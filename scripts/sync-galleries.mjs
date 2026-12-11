import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const galleriesJsonPath = path.join(rootDir, "src/data/galleries.json");
const galleriesDirPath = path.join(rootDir, "src/assets/images/galleries");
const galleryImageBasePath = "/assets/images/galleries";

const imageExtension = ".webp";
const convertibleExtensions = new Set([".jpg", ".jpeg", ".png", ".avif", ".gif", ".tif", ".tiff"]);
const acronymMap = new Map([["rpg", "RPG"]]);
const maxDimension = 1600;
const webpQuality = 75;

function formatTitleFromSlug(slug) {
    const parts = slug
        .split(/[-_]+/)
        .filter(Boolean)
        .map((part) => part.trim());

    return parts
        .map((part, index) => {
            if (/^\d+$/.test(part) && index === parts.length - 1) {
                return `#${part}`;
            }

            const acronym = acronymMap.get(part.toLowerCase());

            if (acronym) {
                return acronym;
            }

            return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
        })
        .join(" ");
}

async function optimizeExistingWebp(filePath) {
    const metadata = await sharp(filePath).metadata();
    const longestSide = Math.max(metadata.width ?? 0, metadata.height ?? 0);

    if (longestSide <= maxDimension) {
        return false;
    }

    const optimized = await sharp(filePath)
        .rotate()
        .resize({ width: maxDimension, height: maxDimension, fit: "inside", withoutEnlargement: true })
        .webp({ quality: webpQuality })
        .toBuffer();

    await writeFile(filePath, optimized);
    return true;
}

async function scanGalleryFolder(folderName) {
    const folderPath = path.join(galleriesDirPath, folderName);
    const entries = (await readdir(folderPath, { withFileTypes: true }))
        .filter((entry) => entry.isFile())
        .map((entry) => entry.name)
        .sort((left, right) => left.localeCompare(right, undefined, { numeric: true }));

    const webpFiles = new Set(entries.filter((fileName) => path.extname(fileName).toLowerCase() === imageExtension));
    let convertedCount = 0;
    let optimizedCount = 0;
    const skipped = [];
    const unsupported = [];

    for (const fileName of entries) {
        const extension = path.extname(fileName).toLowerCase();

        if (extension === imageExtension) {
            if (await optimizeExistingWebp(path.join(folderPath, fileName))) {
                optimizedCount += 1;
            }
            continue;
        }

        if (!convertibleExtensions.has(extension)) {
            unsupported.push(fileName);
            continue;
        }

        const targetName = `${path.basename(fileName, path.extname(fileName))}${imageExtension}`;

        if (webpFiles.has(targetName)) {
            skipped.push(fileName);
            continue;
        }

        await sharp(path.join(folderPath, fileName))
            .rotate()
            .resize({ width: maxDimension, height: maxDimension, fit: "inside", withoutEnlargement: true })
            .webp({ quality: webpQuality })
            .toFile(path.join(folderPath, targetName));

        webpFiles.add(targetName);
        convertedCount += 1;
    }

    const images = [...webpFiles]
        .sort((left, right) => left.localeCompare(right, undefined, { numeric: true }))
        .map((fileName) => `${galleryImageBasePath}/${folderName}/${fileName}`);

    return { images, convertedCount, optimizedCount, skipped, unsupported };
}

function mergeGalleryImages(existingImages, folderImages) {
    const available = new Set(folderImages);
    const existing = new Set(existingImages);
    const merged = [];

    for (const image of existingImages) {
        if (available.has(image)) {
            merged.push(image);
            continue;
        }

        const extension = path.extname(image).toLowerCase();

        if (extension !== imageExtension) {
            const twin = `${image.slice(0, -extension.length)}${imageExtension}`;

            if (available.has(twin) && !existing.has(twin)) {
                merged.push(twin);
            }
        }
    }

    const seen = new Set(merged);

    for (const image of folderImages) {
        if (!seen.has(image)) {
            merged.push(image);
        }
    }

    return merged;
}

async function getFolderTimestamp(folderName) {
    const folderPath = path.join(galleriesDirPath, folderName);
    const folderStats = await stat(folderPath);

    if (folderStats.birthtimeMs > 0) {
        return folderStats.birthtimeMs;
    }

    return Math.min(folderStats.mtimeMs, folderStats.ctimeMs);
}

async function main() {
    const galleriesJson = await readFile(galleriesJsonPath, "utf8");
    const galleries = JSON.parse(galleriesJson);
    const existingSlugs = new Set(galleries.map((gallery) => gallery.slug));
    const folderEntries = await readdir(galleriesDirPath, { withFileTypes: true });
    const folderNames = folderEntries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
    const folderTimestamps = new Map(
        await Promise.all(folderNames.map(async (folderName) => [folderName, await getFolderTimestamp(folderName)])),
    );
    const sortedFolderNames = [...folderNames].sort((left, right) => {
        const timestampDiff = folderTimestamps.get(left) - folderTimestamps.get(right);

        if (timestampDiff !== 0) {
            return timestampDiff;
        }

        return left.localeCompare(right, undefined, { numeric: true });
    });

    const scans = new Map();
    let convertedTotal = 0;
    let optimizedTotal = 0;
    const skipped = [];
    const unsupported = [];

    for (const folderName of sortedFolderNames) {
        const scan = await scanGalleryFolder(folderName);
        scans.set(folderName, scan);

        if (scan.convertedCount > 0) {
            console.log(`Converted ${scan.convertedCount} image(s) to .webp in ${folderName}.`);
            convertedTotal += scan.convertedCount;
        }
        if (scan.optimizedCount > 0) {
            console.log(`Optimized ${scan.optimizedCount} oversized image(s) in ${folderName}.`);
            optimizedTotal += scan.optimizedCount;
        }
        skipped.push(...scan.skipped.map((fileName) => `${folderName}/${fileName}`));
        unsupported.push(...scan.unsupported.map((fileName) => `${folderName}/${fileName}`));
    }

    const changedGalleries = [];
    const updatedGalleries = galleries.map((gallery) => {
        const scan = scans.get(gallery.slug);

        if (!scan || !Array.isArray(gallery.images)) {
            return gallery;
        }

        const images = mergeGalleryImages(gallery.images, scan.images);

        if (JSON.stringify(images) === JSON.stringify(gallery.images)) {
            return gallery;
        }

        changedGalleries.push(gallery.slug);
        return { ...gallery, images };
    });

    const missingFolders = sortedFolderNames.filter((folderName) => !existingSlugs.has(folderName));
    const newGalleries = missingFolders.map((folderName) => ({
        slug: folderName,
        title: formatTitleFromSlug(folderName),
        description: "",
        images: scans.get(folderName).images,
    }));

    const updated = [...newGalleries.reverse(), ...updatedGalleries];
    const nextJson = `${JSON.stringify(updated, null, 4)}\n`;
    const hasChanges = nextJson !== galleriesJson;

    if (hasChanges) {
        await writeFile(galleriesJsonPath, nextJson, "utf8");
    }

    if (newGalleries.length > 0) {
        console.log(`Added ${newGalleries.length} gallery entr${newGalleries.length === 1 ? "y" : "ies"}:`);

        for (const gallery of newGalleries) {
            console.log(`- ${gallery.slug} -> ${gallery.title} (${gallery.images.length} images)`);
        }
    }

    if (changedGalleries.length > 0) {
        console.log(`Refreshed image list for: ${changedGalleries.join(", ")}.`);
    }

    if (!hasChanges && convertedTotal === 0 && optimizedTotal === 0) {
        console.log("No changes.");
    }

    if (optimizedTotal > 0) {
        console.log(`Shrunk ${optimizedTotal} image(s) to a ${maxDimension} px long edge.`);
    }

    if (skipped.length > 0) {
        console.log(`Skipped ${skipped.length} non-webp file(s) that already have a .webp version.`);
    }

    if (unsupported.length > 0) {
        console.warn(`Unsupported file type(s), convert to .webp manually: ${unsupported.join(", ")}`);
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { validateEvents, validateGalleries } from "./lib/validation.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const eventsPath = path.join(rootDir, "src/data/events.json");
const galleriesPath = path.join(rootDir, "src/data/galleries.json");
const galleriesDirPath = path.join(rootDir, "src/assets/images/galleries");

async function readJson(filePath, label) {
    let contents;

    try {
        contents = await readFile(filePath, "utf8");
    } catch (error) {
        throw new Error(`${label}: cannot read file (${error.message})`);
    }

    try {
        return JSON.parse(contents);
    } catch (error) {
        throw new Error(`${label}: invalid JSON (${error.message})`);
    }
}

async function main() {
    const events = await readJson(eventsPath, "src/data/events.json");
    const galleries = await readJson(galleriesPath, "src/data/galleries.json");

    if (!Array.isArray(events)) {
        throw new Error("src/data/events.json must contain an array");
    }

    if (!Array.isArray(galleries)) {
        throw new Error("src/data/galleries.json must contain an array");
    }

    const folderEntries = await readdir(galleriesDirPath, { withFileTypes: true });
    const folderNames = new Set(folderEntries.filter((entry) => entry.isDirectory()).map((entry) => entry.name));
    const webpByFolder = new Map(
        await Promise.all(
            [...folderNames].map(async (folderName) => {
                const files = await readdir(path.join(galleriesDirPath, folderName), { withFileTypes: true });

                return [
                    folderName,
                    new Set(
                        files
                            .filter((entry) => entry.isFile() && entry.name.endsWith(".webp"))
                            .map((entry) => entry.name),
                    ),
                ];
            }),
        ),
    );

    const errors = [...validateEvents(events), ...validateGalleries(galleries, folderNames, webpByFolder)];

    if (errors.length > 0) {
        console.error(`Data validation failed with ${errors.length} error(s):`);
        errors.forEach((error) => console.error(`  - ${error}`));
        process.exitCode = 1;
        return;
    }

    console.log(`Data OK: ${events.length} events, ${galleries.length} galleries.`);
}

main().catch((error) => {
    console.error(`Data validation failed: ${error.message}`);
    process.exitCode = 1;
});

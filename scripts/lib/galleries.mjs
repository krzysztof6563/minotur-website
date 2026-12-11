import path from "node:path";

const acronymMap = new Map([["rpg", "RPG"]]);

export const imageExtension = ".webp";

export function formatTitleFromSlug(slug) {
    const parts = slug.split(/[-_]+/).filter(Boolean);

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

export function mergeGalleryImages(existingImages, folderImages) {
    const available = new Set(folderImages);
    const merged = [];
    const seen = new Set();

    const push = (image) => {
        if (!available.has(image) || seen.has(image)) {
            return;
        }

        seen.add(image);
        merged.push(image);
    };

    for (const image of existingImages) {
        const extension = path.extname(image).toLowerCase();

        if (extension === imageExtension) {
            push(image);
        } else {
            push(`${image.slice(0, -extension.length)}${imageExtension}`);
        }
    }

    for (const image of folderImages) {
        push(image);
    }

    return merged;
}

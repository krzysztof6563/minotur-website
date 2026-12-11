import { eventTypes } from "../../src/helpers/eventTypes.js";

const slugPattern = /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/;
const datePattern = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/;
const galleryImagePrefix = "/assets/images/galleries/";
const validEventTypes = new Set(eventTypes.map((type) => type.value));

const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;

export function isValidDate(value) {
    const match = datePattern.exec(value);

    if (!match) {
        return false;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const hour = Number(match[4]);
    const minute = Number(match[5]);

    if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) {
        return false;
    }

    const date = new Date(0);
    date.setUTCFullYear(year, month - 1, day);
    date.setUTCHours(hour, minute, 0, 0);

    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function isHttpUrl(value) {
    if (typeof value !== "string") {
        return false;
    }

    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

export function validateEvents(events) {
    const errors = [];
    const fail = (where, message) => {
        errors.push(`${where}: ${message}`);
    };
    const seenSlugs = new Map();

    events.forEach((event, index) => {
        const where = `events[${index}]`;

        if (!isObject(event)) {
            fail(where, "must be an object");
            return;
        }

        const label = isNonEmptyString(event.slug) ? `${where} (${event.slug})` : where;

        if (!isNonEmptyString(event.slug)) {
            fail(`${label}.slug`, "must be a non-empty string");
        } else if (!slugPattern.test(event.slug)) {
            fail(`${label}.slug`, `"${event.slug}" is not a URL-safe slug`);
        } else if (seenSlugs.has(event.slug)) {
            fail(`${label}.slug`, `duplicates events[${seenSlugs.get(event.slug)}]`);
        } else {
            seenSlugs.set(event.slug, index);
        }

        for (const field of ["name", "location", "address"]) {
            if (!isNonEmptyString(event[field])) {
                fail(`${label}.${field}`, "must be a non-empty string");
            }
        }

        if (typeof event.description !== "string") {
            fail(`${label}.description`, "must be a string");
        }

        if (typeof event.date !== "string" || !isValidDate(event.date)) {
            fail(`${label}.date`, `"${event.date}" must be a real date in "YYYY-MM-DD HH:MM" format`);
        }

        if (event.eventLink != null && !isHttpUrl(event.eventLink)) {
            fail(`${label}.eventLink`, "must be null or an http(s) URL");
        }

        if (!validEventTypes.has(event.type)) {
            fail(`${label}.type`, `"${event.type}" must be one of: ${[...validEventTypes].join(", ")}`);
        }

        if (event.tags !== undefined) {
            if (!Array.isArray(event.tags)) {
                fail(`${label}.tags`, "must be an array of strings");
            } else {
                event.tags.forEach((tag, tagIndex) => {
                    if (!isNonEmptyString(tag)) {
                        fail(`${label}.tags[${tagIndex}]`, "must be a non-empty string");
                    }
                });
            }
        }
    });

    return errors;
}

export function validateGalleries(galleries, folderNames, webpByFolder) {
    const errors = [];
    const fail = (where, message) => {
        errors.push(`${where}: ${message}`);
    };
    const seenSlugs = new Map();
    const coveredFolders = new Set();

    galleries.forEach((gallery, index) => {
        const where = `galleries[${index}]`;

        if (!isObject(gallery)) {
            fail(where, "must be an object");
            return;
        }

        const label = isNonEmptyString(gallery.slug) ? `${where} (${gallery.slug})` : where;
        let hasValidSlug = false;

        if (!isNonEmptyString(gallery.slug)) {
            fail(`${label}.slug`, "must be a non-empty string");
        } else if (!slugPattern.test(gallery.slug)) {
            fail(`${label}.slug`, `"${gallery.slug}" is not a URL-safe slug`);
        } else if (seenSlugs.has(gallery.slug)) {
            fail(`${label}.slug`, `duplicates galleries[${seenSlugs.get(gallery.slug)}]`);
        } else {
            seenSlugs.set(gallery.slug, index);
            hasValidSlug = true;
            coveredFolders.add(gallery.slug);

            if (!folderNames.has(gallery.slug)) {
                fail(`${label}.slug`, `no folder at src/assets/images/galleries/${gallery.slug}`);
            }
        }

        if (!isNonEmptyString(gallery.title)) {
            fail(`${label}.title`, "must be a non-empty string");
        }

        if (typeof gallery.description !== "string") {
            fail(`${label}.description`, "must be a string");
        }

        if (!Array.isArray(gallery.images) || gallery.images.length === 0) {
            fail(`${label}.images`, "must be a non-empty array");
            return;
        }

        const referenced = new Set();
        const prefix = `${galleryImagePrefix}${gallery.slug}/`;

        gallery.images.forEach((image, imageIndex) => {
            const imageWhere = `${label}.images[${imageIndex}]`;

            if (!isNonEmptyString(image)) {
                fail(imageWhere, "must be a non-empty string");
                return;
            }

            if (referenced.has(image)) {
                fail(imageWhere, `duplicate image "${image}"`);
            }
            referenced.add(image);

            if (!hasValidSlug) {
                return;
            }

            if (!image.startsWith(prefix)) {
                fail(imageWhere, `must start with "${prefix}"`);
                return;
            }

            const fileName = image.slice(prefix.length);

            if (fileName.includes("/")) {
                fail(imageWhere, "must point to a file directly in the gallery folder");
                return;
            }

            if (!fileName.endsWith(".webp")) {
                fail(imageWhere, "must reference a .webp file");
                return;
            }

            if (!webpByFolder.get(gallery.slug)?.has(fileName)) {
                fail(imageWhere, `file src/assets/images/galleries/${gallery.slug}/${fileName} does not exist`);
            }
        });

        if (hasValidSlug) {
            for (const fileName of webpByFolder.get(gallery.slug) ?? []) {
                const imagePath = `${prefix}${fileName}`;

                if (!referenced.has(imagePath)) {
                    fail(`${label}.images`, `missing "${fileName}" from the folder; run npm run sync:galleries`);
                }
            }
        }
    });

    for (const folderName of folderNames) {
        if (!coveredFolders.has(folderName)) {
            fail("galleries", `folder "${folderName}" has no entry; run npm run sync:galleries`);
        }
    }

    return errors;
}

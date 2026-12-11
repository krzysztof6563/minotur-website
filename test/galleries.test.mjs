import test from "node:test";
import assert from "node:assert/strict";

import { formatTitleFromSlug, mergeGalleryImages } from "../scripts/lib/galleries.mjs";

const image = (name) => `/assets/images/galleries/g/${name}`;

test("mergeGalleryImages keeps the curated order", () => {
    assert.deepEqual(mergeGalleryImages([image("b.webp"), image("a.webp")], [image("a.webp"), image("b.webp")]), [
        image("b.webp"),
        image("a.webp"),
    ]);
});

test("mergeGalleryImages swaps a converted original for its webp twin", () => {
    assert.deepEqual(mergeGalleryImages([image("photo.jpg")], [image("photo.webp")]), [image("photo.webp")]);
});

test("mergeGalleryImages drops images that are no longer on disk", () => {
    assert.deepEqual(mergeGalleryImages([image("gone.webp"), image("keep.webp")], [image("keep.webp")]), [
        image("keep.webp"),
    ]);
});

test("mergeGalleryImages appends new photos without duplicating existing ones", () => {
    assert.deepEqual(mergeGalleryImages([image("a.webp")], [image("a.webp"), image("b.webp")]), [
        image("a.webp"),
        image("b.webp"),
    ]);
});

test("mergeGalleryImages builds a new gallery from the folder", () => {
    assert.deepEqual(mergeGalleryImages([], [image("a.webp"), image("b.webp")]), [image("a.webp"), image("b.webp")]);
});

test("formatTitleFromSlug titles a gallery", () => {
    assert.equal(formatTitleFromSlug("otwarte-sesje-rpg-16"), "Otwarte Sesje RPG #16");
    assert.equal(formatTitleFromSlug("turniej-quake-3"), "Turniej Quake #3");
    assert.equal(formatTitleFromSlug("start_minotura"), "Start Minotura");
});

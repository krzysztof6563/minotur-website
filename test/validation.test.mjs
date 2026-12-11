import test from "node:test";
import assert from "node:assert/strict";

import { isValidDate, validateEvents, validateGalleries } from "../scripts/lib/validation.mjs";

const event = (overrides = {}) => ({
    slug: "turniej-quake-3",
    name: "Turniej Quake 3",
    location: "Komnata Kości",
    address: "Cechowa 4, Chojnice",
    date: "2026-12-12 18:00",
    eventLink: null,
    type: "rpg",
    description: "<p>Opis</p>",
    tags: ["turniej"],
    ...overrides,
});

const gallery = (overrides = {}) => ({
    slug: "turniej-quake-3",
    title: "Turniej Quake #3",
    description: "",
    images: ["/assets/images/galleries/turniej-quake-3/a.webp"],
    ...overrides,
});

const folderNames = new Set(["turniej-quake-3"]);
const webpByFolder = new Map([["turniej-quake-3", new Set(["a.webp"])]]);

test("isValidDate accepts real dates, including a leap day", () => {
    assert.equal(isValidDate("2026-12-12 18:00"), true);
    assert.equal(isValidDate("2024-02-29 23:59"), true);
});

test("isValidDate rejects impossible or overflowing dates", () => {
    assert.equal(isValidDate("2026-02-30 19:00"), false);
    assert.equal(isValidDate("2026-04-31 19:00"), false);
    assert.equal(isValidDate("2026-02-29 19:00"), false);
    assert.equal(isValidDate("2026-01-01 24:00"), false);
    assert.equal(isValidDate("2026-01-01 19:60"), false);
    assert.equal(isValidDate("2026-01-01T19:00"), false);
    assert.equal(isValidDate("2026-1-1 19:00"), false);
});

test("validateEvents accepts a well-formed event", () => {
    assert.deepEqual(validateEvents([event()]), []);
});

test("validateEvents reports a duplicate slug", () => {
    const errors = validateEvents([event(), event()]);

    assert.equal(errors.length, 1);
    assert.match(errors[0], /duplicates events\[0\]/);
});

test("validateEvents reports an unknown type", () => {
    const errors = validateEvents([event({ type: "board-games" })]);

    assert.equal(errors.length, 1);
    assert.match(errors[0], /"board-games" must be one of: /);
});

test("validateEvents reports an impossible date and an empty required field", () => {
    const errors = validateEvents([event({ date: "2026-02-30 19:00", name: "" })]);
    const report = errors.join("\n");

    assert.equal(errors.length, 2);
    assert.match(report, /must be a real date in "YYYY-MM-DD HH:MM" format/);
    assert.match(report, /name: must be a non-empty string/);
});

test("validateGalleries accepts a well-formed gallery", () => {
    assert.deepEqual(validateGalleries([gallery()], folderNames, webpByFolder), []);
});

test("validateGalleries reports a listed image that is not on disk", () => {
    const errors = validateGalleries(
        [gallery({ images: ["/assets/images/galleries/turniej-quake-3/gone.webp"] })],
        folderNames,
        webpByFolder,
    );
    const report = errors.join("\n");

    assert.equal(errors.length, 2);
    assert.match(report, /gone\.webp does not exist/);
    assert.match(report, /missing "a\.webp" from the folder/);
});

test("validateGalleries reports a gallery with no matching folder", () => {
    const errors = validateGalleries([gallery()], new Set(), new Map());

    assert.match(errors.join("\n"), /no folder at src\/assets\/images\/galleries\/turniej-quake-3/);
});

test("validateGalleries reports a folder with no entry", () => {
    const errors = validateGalleries([], new Set(["turniej-quake-3"]), new Map());

    assert.equal(errors.length, 1);
    assert.match(errors[0], /folder "turniej-quake-3" has no entry/);
});

test("validateGalleries rejects a non-webp image reference", () => {
    const errors = validateGalleries(
        [gallery({ images: ["/assets/images/galleries/turniej-quake-3/a.jpg"] })],
        folderNames,
        new Map([["turniej-quake-3", new Set()]]),
    );

    assert.equal(errors.length, 1);
    assert.match(errors[0], /must reference a \.webp file/);
});

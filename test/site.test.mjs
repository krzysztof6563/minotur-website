import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { assertCnameMatches, normalizeSiteUrl } from "../scripts/lib/site.mjs";
import { SITE_URL } from "../src/site.js";

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

test("normalizeSiteUrl trims, adds a protocol and strips trailing slashes", () => {
    assert.equal(normalizeSiteUrl("minotur.pl\n"), "https://minotur.pl");
    assert.equal(normalizeSiteUrl(" https://minotur.pl/ "), "https://minotur.pl");
    assert.equal(normalizeSiteUrl("http://example.com//"), "http://example.com");
});

test("normalizeSiteUrl rejects an empty value", () => {
    assert.throws(() => normalizeSiteUrl("  "), /Site URL is empty/);
});

test("assertCnameMatches returns the normalized CNAME when it matches", () => {
    assert.equal(assertCnameMatches("minotur.pl", "https://minotur.pl"), "https://minotur.pl");
});

test("assertCnameMatches rejects a CNAME that disagrees with SITE_URL", () => {
    assert.throws(() => assertCnameMatches("staging.minotur.pl", "https://minotur.pl"), /does not match SITE_URL/);
});

test("public/CNAME matches SITE_URL in src/site.js", async () => {
    const cname = await readFile(path.join(rootDir, "public", "CNAME"), "utf8");

    assert.equal(assertCnameMatches(cname, SITE_URL), SITE_URL);
});

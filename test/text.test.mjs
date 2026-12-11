import test from "node:test";
import assert from "node:assert/strict";

import { stripHtml } from "../src/helpers/text.js";

test("stripHtml removes tags and collapses whitespace", () => {
    assert.equal(stripHtml("<p>Hello <strong>world</strong></p>"), "Hello world");
    assert.equal(stripHtml("  <p>a</p>\n<p>b</p>  "), "a b");
});

test("stripHtml defaults to an empty string", () => {
    assert.equal(stripHtml(), "");
    assert.equal(stripHtml(""), "");
});

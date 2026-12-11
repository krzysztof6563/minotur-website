import test from "node:test";
import assert from "node:assert/strict";

import { getEventTypeNameAndEmoji, getUpcomingEvents, parseEventDate } from "../src/helpers/events.js";
import { eventTypes } from "../src/helpers/eventTypes.js";

const iso = (value) => parseEventDate(value).toISOString();
const event = (slug, date) => ({ slug, date });

test("parseEventDate uses CET in winter", () => {
    assert.equal(iso("2026-01-15 18:00"), "2026-01-15T17:00:00.000Z");
});

test("parseEventDate uses CEST in summer", () => {
    assert.equal(iso("2026-07-15 18:00"), "2026-07-15T16:00:00.000Z");
});

test("parseEventDate handles the spring DST jump", () => {
    assert.equal(iso("2026-03-29 01:30"), "2026-03-29T00:30:00.000Z");
    assert.equal(iso("2026-03-29 03:00"), "2026-03-29T01:00:00.000Z");
});

test("parseEventDate handles the autumn DST fall-back", () => {
    assert.equal(iso("2026-10-25 01:30"), "2026-10-24T23:30:00.000Z");
    assert.equal(iso("2026-10-25 03:30"), "2026-10-25T02:30:00.000Z");
});

test("getUpcomingEvents keeps events until the end of the following day", () => {
    const events = [
        event("yesterday-afternoon", "2026-12-10 18:00"),
        event("tomorrow", "2026-12-12 12:00"),
        event("today", "2026-12-11 15:00"),
        event("yesterday-evening", "2026-12-10 23:00"),
    ];
    const now = new Date("2026-12-11T20:00:00Z");

    assert.deepEqual(
        getUpcomingEvents(events, now).map((item) => item.slug),
        ["yesterday-evening", "today", "tomorrow"],
    );
});

test("getUpcomingEvents drops events once the cutoff passes", () => {
    const events = [event("yesterday", "2026-12-10 23:00")];

    assert.equal(getUpcomingEvents(events, new Date("2026-12-11T21:59:59Z")).length, 1);
    assert.equal(getUpcomingEvents(events, new Date("2026-12-11T22:00:00Z")).length, 0);
});

test("getUpcomingEvents does not mutate its input", () => {
    const events = [event("later", "2026-12-12 12:00"), event("today", "2026-12-11 15:00")];
    const original = [...events];

    getUpcomingEvents(events, new Date("2026-12-11T20:00:00Z"));

    assert.deepEqual(events, original);
});

test("every event type maps to a label and emoji", () => {
    for (const type of eventTypes) {
        assert.deepEqual(getEventTypeNameAndEmoji({ type: type.value }), {
            name: type.label,
            emoji: type.emoji,
        });
    }
});

test("unknown or missing event types fall back", () => {
    assert.deepEqual(getEventTypeNameAndEmoji({ type: "unknown" }), { name: "Wydarzenie", emoji: "📌" });
    assert.deepEqual(getEventTypeNameAndEmoji({}), { name: "Wydarzenie", emoji: "📌" });
});

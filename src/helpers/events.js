import eventsData from "../data/events.json" with { type: "json" };
import { getEventTypeNameAndEmoji } from "./eventTypes.js";

const events = eventsData;
const EVENT_TIME_ZONE = "Europe/Warsaw";
const EVENT_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/;
const eventDatePartsFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: EVENT_TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
});

const getTimeZoneOffset = (date) => {
    const parts = Object.fromEntries(
        eventDatePartsFormatter.formatToParts(date).map(({ type, value }) => [type, value]),
    );

    return (
        Date.UTC(
            Number(parts.year),
            Number(parts.month) - 1,
            Number(parts.day),
            Number(parts.hour),
            Number(parts.minute),
            Number(parts.second),
        ) - date.getTime()
    );
};

const parseEventDate = (dateString) => {
    const match = EVENT_DATE_PATTERN.exec(dateString);

    if (!match) {
        return new Date(dateString);
    }

    const [, year, month, day, hour, minute] = match;
    const wallClockAsUtc = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
    const guessedTimestamp = wallClockAsUtc - getTimeZoneOffset(new Date(wallClockAsUtc));

    // The offset can change across a DST boundary, so refine once with the guessed instant.
    return new Date(wallClockAsUtc - getTimeZoneOffset(new Date(guessedTimestamp)));
};

const formatEventDate = (dateString) =>
    parseEventDate(dateString).toLocaleString("pl-PL", {
        timeZone: EVENT_TIME_ZONE,
        dateStyle: "long",
        timeStyle: "short",
    });

const isEventPast = (event, referenceTime = new Date()) => {
    const cutoff = parseEventDate(event.date);
    cutoff.setDate(cutoff.getDate() + 1);
    return referenceTime >= cutoff;
};

const getUpcomingEvents = (eventList, now = new Date()) =>
    eventList
        .filter((event) => !isEventPast(event, now))
        .sort((a, b) => parseEventDate(a.date) - parseEventDate(b.date));

const upcomingEvents = getUpcomingEvents(eventsData);
const pastEvents = eventsData
    .filter((event) => isEventPast(event))
    .sort((a, b) => parseEventDate(b.date) - parseEventDate(a.date));

export {
    events,
    upcomingEvents,
    pastEvents,
    isEventPast,
    getEventTypeNameAndEmoji,
    parseEventDate,
    formatEventDate,
    getUpcomingEvents,
};

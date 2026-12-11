export const eventTypes = [
    { value: "rpg", label: "RPG", emoji: "🎲" },
    { value: "video-games", label: "Gry cyfrowe", emoji: "🎮" },
    { value: "prel", label: "Spotkanie", emoji: "🗒️" },
    { value: "larp", label: "LARP", emoji: "🎭" },
    { value: "other", label: "Inne", emoji: "🃏" },
];

const fallbackEventType = { label: "Wydarzenie", emoji: "📌" };

export const getEventTypeNameAndEmoji = (event) => {
    const eventType = eventTypes.find((item) => item.value === event?.type) ?? fallbackEventType;

    return {
        name: eventType.label,
        emoji: eventType.emoji,
    };
};

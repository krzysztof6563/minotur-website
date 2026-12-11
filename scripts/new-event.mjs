import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const eventsJsonPath = path.resolve(__dirname, "../src/data/events.json");

const eventTypes = [
    { value: "rpg", label: "RPG" },
    { value: "video-games", label: "Gry cyfrowe" },
    { value: "prel", label: "Spotkanie" },
    { value: "larp", label: "LARP" },
];

const defaults = {
    location: "Komnata Kości",
    address: "Cechowa 4, Chojnice",
    description: "<p>Więcej informacji już niedługo!</p>",
};

const diacritics = {
    ą: "a",
    ć: "c",
    ę: "e",
    ł: "l",
    ń: "n",
    ó: "o",
    ś: "s",
    ź: "z",
    ż: "z",
};

function slugify(value) {
    return value
        .toLowerCase()
        .replace(/[ąćęłńóśźż]/g, (char) => diacritics[char])
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function parseArgs(argv) {
    const args = {};

    for (let index = 0; index < argv.length; index += 1) {
        const argument = argv[index];

        if (!argument.startsWith("--")) {
            continue;
        }

        const [key, inlineValue] = argument.slice(2).split("=", 2);
        args[key] = inlineValue ?? argv[index + 1];

        if (inlineValue === undefined) {
            index += 1;
        }
    }

    return args;
}

function isValidDate(value) {
    if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(value)) {
        return false;
    }

    return !Number.isNaN(new Date(value.replace(" ", "T")).getTime());
}

async function run() {
    const args = parseArgs(process.argv.slice(2));
    const eventsJson = await readFile(eventsJsonPath, "utf8");
    const events = JSON.parse(eventsJson);
    const interactive = input.isTTY;
    const rl = interactive ? createInterface({ input, output }) : null;

    async function ask(label, { required = false, fallback = "" } = {}) {
        if (!interactive) {
            if (required && !fallback) {
                throw new Error(`Missing required value for: ${label}`);
            }

            return fallback;
        }

        const hint = fallback ? ` [${fallback}]` : "";
        const answer = (await rl.question(`${label}${hint}: `)).trim();

        if (!answer) {
            if (required && !fallback) {
                throw new Error(`${label} is required.`);
            }

            return fallback;
        }

        return answer;
    }

    try {
        const name = args.name ?? (await ask("Event name", { required: true }));
        const slugFallback = slugify(name);
        const slug = args.slug ?? (await ask("Slug (URL)", { fallback: slugFallback }));

        if (events.some((event) => event.slug === slug)) {
            throw new Error(`An event with slug "${slug}" already exists.`);
        }

        let type = args.type;

        if (!type && interactive) {
            const menu = eventTypes.map((item, index) => `  ${index + 1}. ${item.label}`).join("\n");
            const choice = await rl.question(`Type:\n${menu}\nChoose [1]: `);
            const selected = eventTypes[Number(choice || 1) - 1];

            if (!selected) {
                throw new Error("Invalid type selection.");
            }

            type = selected.value;
        }

        type = type ?? eventTypes[0].value;

        if (!eventTypes.some((item) => item.value === type)) {
            throw new Error(`Invalid type "${type}". Use one of: ${eventTypes.map((item) => item.value).join(", ")}`);
        }

        const date = args.date ?? (await ask("Date (YYYY-MM-DD HH:MM)", { required: true }));

        if (!isValidDate(date)) {
            throw new Error(`Invalid date "${date}". Use the format YYYY-MM-DD HH:MM.`);
        }

        const endDate =
            (args["end-date"] ?? (await ask("End date (optional, YYYY-MM-DD HH:MM)", { fallback: "" }))) || "";

        if (endDate) {
            if (!isValidDate(endDate)) {
                throw new Error(`Invalid end date "${endDate}". Use the format YYYY-MM-DD HH:MM.`);
            }

            if (new Date(endDate.replace(" ", "T")) <= new Date(date.replace(" ", "T"))) {
                throw new Error("End date must be after the start date.");
            }
        }

        const location = args.location ?? (await ask("Location", { fallback: defaults.location }));
        const address = args.address ?? (await ask("Address", { fallback: defaults.address }));
        const eventLink = (args.link ?? (await ask("Event link (optional)", { fallback: "" }))) || null;
        const tagsInput = args.tags ?? (await ask("Tags (comma separated, optional)", { fallback: "" }));
        const tags = tagsInput
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean);
        const description =
            args.description ?? (await ask("Description (HTML, optional)", { fallback: defaults.description }));

        const event = {
            slug,
            name,
            location,
            address,
            date,
            ...(endDate ? { endDate } : {}),
            eventLink,
            type,
            description,
            tags,
        };

        events.unshift(event);
        await writeFile(eventsJsonPath, `${JSON.stringify(events, null, 4)}\n`, "utf8");

        console.log(`Added event "${name}" (${event.slug}).`);
        console.log(`Page: /wydarzenie/${event.slug}`);
        console.log(`Edit src/data/events.json to refine the description or tags.`);
    } finally {
        rl?.close();
    }
}

run().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});

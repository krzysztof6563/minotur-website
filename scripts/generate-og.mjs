import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

import events from "../src/data/events.json" with { type: "json" };
import { getEventTypeNameAndEmoji } from "../src/helpers/eventTypes.js";
import { buildEventCard, buildRootCard, CARD_HEIGHT, CARD_WIDTH, loadFonts, logoPath } from "./lib/og.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const publicDir = path.join(rootDir, "public");
const eventImageDir = path.join(publicDir, "og", "events");

const fallbackType = { name: "Wydarzenie", emoji: "📌" };

const getType = (event) => getEventTypeNameAndEmoji(event) ?? fallbackType;

const emblemBuffer = (width, height) =>
    sharp(logoPath, { density: 600 }).resize(width, height, { fit: "fill" }).png().toBuffer();

const renderCard = async ({ svg, overlays }, outputPath) => {
    const composites = await Promise.all(
        overlays.map(async (overlay) => ({
            input: await emblemBuffer(overlay.width, overlay.height),
            left: overlay.left,
            top: overlay.top,
        })),
    );

    await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).composite(composites).toFile(outputPath);
};

const run = async () => {
    const fonts = await loadFonts();

    await mkdir(eventImageDir, { recursive: true });

    await renderCard(buildRootCard(fonts), path.join(publicDir, "og-image.png"));
    console.log(`og-image.png (${CARD_WIDTH}x${CARD_HEIGHT})`);

    for (const event of events) {
        await renderCard(buildEventCard(event, getType(event), fonts), path.join(eventImageDir, `${event.slug}.png`));
    }

    const manifestPath = path.join(rootDir, "src", "data", "og-images.json");
    const slugs = events.map((event) => event.slug);
    await writeFile(manifestPath, `${JSON.stringify(slugs, null, 4)}\n`, "utf8");

    console.log(`og/events/*.png (${slugs.length})`);
    console.log(`src/data/og-images.json (${slugs.length})`);
};

run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});

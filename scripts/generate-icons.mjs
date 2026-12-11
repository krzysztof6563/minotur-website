import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

import { SITE_NAME, SITE_URL } from "../src/site.js";
import { brand, logoPath } from "./lib/og.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const publicDir = path.join(rootDir, "public");

const ICO_SIZES = [16, 32, 48];
const PNG_SIZES = [192, 512];
const MASTER_SIZE = 1024;
const EMBLEM_INSET = 0.86;
const MASKABLE_INSET = 0.79;

const circleMask = (size) =>
    Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`,
    );

// The emblem artwork bleeds to its own viewBox edges, so it sits on a disc: the clip then reads
// as a badge frame instead of a straight edge cutting through a wing.
const discIcon = async (size) => {
    const master = await sharp(logoPath, { density: 1200 })
        .resize(MASTER_SIZE, MASTER_SIZE, { fit: "cover" })
        .png()
        .toBuffer();

    const inner = Math.round(size * EMBLEM_INSET);
    const offset = Math.round((size - inner) / 2);
    const emblem = await sharp(master).resize(inner, inner).png().toBuffer();

    return sharp({ create: { width: size, height: size, channels: 4, background: brand.surface } })
        .composite([
            { input: emblem, left: offset, top: offset },
            { input: circleMask(size), blend: "dest-in" },
        ])
        .png()
        .toBuffer();
};

const platedIcon = async (size) => {
    const inner = Math.round(size * MASKABLE_INSET);
    const offset = Math.round((size - inner) / 2);

    return sharp({ create: { width: size, height: size, channels: 4, background: brand.bg } })
        .composite([{ input: await discIcon(inner), left: offset, top: offset }])
        .png()
        .toBuffer();
};

const buildIco = (entries) => {
    const header = Buffer.alloc(6);
    header.writeUInt16LE(0, 0);
    header.writeUInt16LE(1, 2);
    header.writeUInt16LE(entries.length, 4);

    const directory = Buffer.alloc(16 * entries.length);
    let offset = 6 + directory.length;

    entries.forEach(({ size, data }, index) => {
        const entry = index * 16;
        directory.writeUInt8(size >= 256 ? 0 : size, entry);
        directory.writeUInt8(size >= 256 ? 0 : size, entry + 1);
        directory.writeUInt8(0, entry + 2);
        directory.writeUInt8(0, entry + 3);
        directory.writeUInt16LE(1, entry + 4);
        directory.writeUInt16LE(32, entry + 6);
        directory.writeUInt32LE(data.length, entry + 8);
        directory.writeUInt32LE(offset, entry + 12);
        offset += data.length;
    });

    return Buffer.concat([header, directory, ...entries.map((entry) => entry.data)]);
};

const run = async () => {
    await mkdir(publicDir, { recursive: true });

    const icoEntries = [];

    for (const size of ICO_SIZES) {
        icoEntries.push({ size, data: await discIcon(size) });
    }

    await writeFile(path.join(publicDir, "favicon.ico"), buildIco(icoEntries));
    await writeFile(path.join(publicDir, "favicon.png"), await discIcon(256));
    await writeFile(path.join(publicDir, "apple-touch-icon.png"), await platedIcon(180));

    for (const size of PNG_SIZES) {
        await writeFile(path.join(publicDir, `icon-${size}.png`), await platedIcon(size));
    }

    const manifest = {
        id: SITE_URL,
        name: SITE_NAME,
        short_name: "Minotur",
        description: "RPG, fantasy i popkultura w Chojnicach.",
        lang: "pl",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: brand.bg,
        theme_color: brand.bg,
        icons: PNG_SIZES.map((size) => ({
            src: `/icon-${size}.png`,
            sizes: `${size}x${size}`,
            type: "image/png",
            purpose: "any maskable",
        })),
    };

    await writeFile(path.join(publicDir, "site.webmanifest"), `${JSON.stringify(manifest, null, 4)}\n`, "utf8");

    console.log("favicon.ico, favicon.png, apple-touch-icon.png, icon-192.png, icon-512.png, site.webmanifest");
};

run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});

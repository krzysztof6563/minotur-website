import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import opentype from "opentype.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONT_DIR = path.resolve(__dirname, "../../src/assets/fonts");
const LOGO_PATH = path.resolve(__dirname, "../../src/assets/logo.svg");

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

export const brand = {
    bg: "#16171d",
    surface: "#1b1c24",
    accent: "#f2d38a",
    text: "#ece9e2",
    muted: "#e9e1c8",
    subtle: "#ece9e2",
};

const fontCache = new Map();

const readFont = async (file) => {
    if (!fontCache.has(file)) {
        const buffer = await readFile(path.join(FONT_DIR, file));
        fontCache.set(
            file,
            opentype.parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)),
        );
    }

    return fontCache.get(file);
};

export const loadFonts = async () => ({
    display: await readFont("Cinzel-Bold.ttf"),
    body: await readFont("Roboto-Regular.ttf"),
    bodyMedium: await readFont("Roboto-Medium.ttf"),
});

export const measureText = (font, text, size, letterSpacing = 0) => {
    const chars = [...text];

    if (!chars.length) {
        return 0;
    }

    const advances = chars.reduce((total, char) => total + font.getAdvanceWidth(char, size), 0);

    return advances + letterSpacing * (chars.length - 1);
};

// Renders text as vector outlines so output does not depend on installed fonts.
export const textPath = (font, text, { x, y, size, fill, opacity = 1, letterSpacing = 0, anchor = "start" }) => {
    const width = measureText(font, text, size, letterSpacing);
    const startX = anchor === "middle" ? x - width / 2 : anchor === "end" ? x - width : x;
    const paths = [];
    let cursor = startX;

    for (const char of [...text]) {
        // Glyph index 0 is .notdef, which would draw a box; skip characters the font cannot render.
        if (char !== " " && font.charToGlyph(char).index !== 0) {
            paths.push(font.getPath(char, cursor, y, size).toPathData(2));
        }

        cursor += font.getAdvanceWidth(char, size) + letterSpacing;
    }

    const opacityAttribute = opacity === 1 ? "" : ` fill-opacity="${opacity}"`;

    return `<path d="${paths.join(" ")}" fill="${fill}"${opacityAttribute}/>`;
};

export const wrapText = (font, text, size, maxWidth, letterSpacing = 0) => {
    const words = text.split(/\s+/).filter(Boolean);
    const lines = [];
    let line = "";

    for (const word of words) {
        const candidate = line ? `${line} ${word}` : word;

        if (line && measureText(font, candidate, size, letterSpacing) > maxWidth) {
            lines.push(line);
            line = word;
        } else {
            line = candidate;
        }
    }

    if (line) {
        lines.push(line);
    }

    return lines;
};

export const truncate = (text, maxLength) => {
    if (text.length <= maxLength) {
        return text;
    }

    const cut = text.slice(0, maxLength);
    const lastSpace = cut.lastIndexOf(" ");

    return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
};

// Keeps the copy inside the card and makes the cut visible instead of clipping it mid-word.
export const clampLines = (font, text, size, maxWidth, maxLines, letterSpacing = 0) => {
    const lines = wrapText(font, text, size, maxWidth, letterSpacing);

    if (lines.length <= maxLines) {
        return lines;
    }

    const kept = lines.slice(0, maxLines);
    const words = kept.at(-1).split(" ");

    while (words.length > 1 && measureText(font, `${words.join(" ")}…`, size, letterSpacing) > maxWidth) {
        words.pop();
    }

    kept[kept.length - 1] = `${words.join(" ")}…`;

    return kept;
};

const background = () => `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1b1c24"/>
      <stop offset="52%" stop-color="#16171d"/>
      <stop offset="100%" stop-color="#0f1014"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.84" cy="0.46" r="0.72">
      <stop offset="0%" stop-color="#f2d38a" stop-opacity="0.16"/>
      <stop offset="62%" stop-color="#f2d38a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowLow" cx="0.88" cy="0.92" r="0.7">
      <stop offset="0%" stop-color="#f2d38a" stop-opacity="0.14"/>
      <stop offset="64%" stop-color="#f2d38a" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="url(#bg)"/>
  <rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="url(#glowLow)"/>
  <rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="url(#glow)"/>
`;

const wrapSvg = (body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${CARD_HEIGHT}" viewBox="0 0 ${CARD_WIDTH} ${CARD_HEIGHT}">${background()}${body}</svg>`;

const domainMark = (fonts, { x, y }) => `
  <circle cx="${x + 3}" cy="${y - 7}" r="3.5" fill="${brand.accent}" fill-opacity="0.5"/>
  ${textPath(fonts.bodyMedium, "minotur.pl", { x: x + 22, y, size: 20, fill: brand.accent, opacity: 0.85 })}
`;

export const buildRootCard = (fonts) => {
    const emblem = { width: 352, height: 362 };
    const center = { x: 1010, y: 315 };

    const body = `
      <circle cx="${center.x}" cy="${center.y}" r="220" fill="${brand.surface}" fill-opacity="0.92"/>
      <circle cx="${center.x}" cy="${center.y}" r="220" fill="none" stroke="${brand.accent}" stroke-opacity="0.22"/>
      ${textPath(fonts.bodyMedium, "CHOJNICKIE STOWARZYSZENIE FANTASTYKI I POPKULTURY", {
          x: 90,
          y: 118,
          size: 15,
          letterSpacing: 3,
          fill: brand.accent,
          opacity: 0.6,
      })}
      ${textPath(fonts.display, "MINOTUR", { x: 88, y: 254, size: 106, letterSpacing: 2.5, fill: brand.accent })}
      <rect x="90" y="288" width="92" height="3" fill="${brand.accent}" fill-opacity="0.5"/>
      ${textPath(fonts.body, "RPG, fantasy i popkultura w Chojnicach", { x: 90, y: 338, size: 31, fill: brand.text })}
      ${textPath(fonts.body, "Społeczność · spotkania · wydarzenia", { x: 90, y: 384, size: 21, fill: brand.muted, opacity: 0.55 })}
      ${domainMark(fonts, { x: 90, y: 562 })}
    `;

    return {
        svg: wrapSvg(body),
        overlays: [
            {
                width: emblem.width,
                height: emblem.height,
                left: Math.round(center.x - emblem.width / 2),
                top: Math.round(center.y - emblem.height / 2),
            },
        ],
    };
};

const balancedLines = (font, text, size, maxWidth) => {
    const words = text.split(/\s+/).filter(Boolean);
    let best = null;

    for (let index = 1; index < words.length; index += 1) {
        const first = words.slice(0, index).join(" ");
        const second = words.slice(index).join(" ");
        const firstWidth = measureText(font, first, size, 0.5);
        const secondWidth = measureText(font, second, size, 0.5);

        if (firstWidth > maxWidth || secondWidth > maxWidth) {
            continue;
        }

        const score = Math.abs(firstWidth - secondWidth);

        if (!best || score < best.score) {
            best = { score, lines: [first, second] };
        }
    }

    return best?.lines ?? null;
};

const fitTitle = (font, text, baseSize, maxWidth) => {
    for (let size = baseSize; size >= 44; size -= 4) {
        if (measureText(font, text, size, 0.5) <= maxWidth) {
            return { size, lines: [text] };
        }

        // Prefer two balanced lines over a greedy break that leaves a word dangling.
        const balanced = balancedLines(font, text, size, maxWidth);

        if (balanced) {
            return { size, lines: balanced };
        }
    }

    return { size: baseSize, lines: wrapText(font, text, baseSize, maxWidth, 0.5) };
};

export const buildEventCard = (event, typeMeta, fonts) => {
    const baseSize = event.name.length > 44 ? 54 : event.name.length > 32 ? 64 : 72;
    const { size: titleSize, lines } = fitTitle(fonts.display, event.name, baseSize, 900);
    const titleLines = lines.slice(0, 3);
    const lineHeight = titleSize * 1.16;
    const titleTop = 168;

    const titlePaths = titleLines
        .map((line, index) =>
            textPath(fonts.display, line, {
                x: 90,
                y: Math.round(titleTop + titleSize * 0.78 + index * lineHeight),
                size: titleSize,
                letterSpacing: 0.5,
                fill: brand.accent,
            }),
        )
        .join("");

    const titleBottom = titleTop + titleSize * 0.78 + (titleLines.length - 1) * lineHeight;

    const pillLabel = typeMeta.name.toUpperCase();
    const pillWidth = Math.round(measureText(fonts.bodyMedium, pillLabel, 15, 2) + 58);

    const description = toPlainText(event.description);
    const descriptionLines = clampLines(fonts.body, description, 20, 800, 2);

    // Details hang off the footer, so a one-line title does not leave a hole mid-card.
    const lastDescriptionY = 500;
    const firstDescriptionY = lastDescriptionY - (descriptionLines.length - 1) * 30;
    const placeY = firstDescriptionY - 46;
    const baseWhenY = placeY - 34;
    const shift = Math.max(0, Math.round(titleBottom + 68 - baseWhenY));
    const whenY = baseWhenY + shift;

    const smallCenter = { x: 1067, y: 517 };
    const smallEmblem = { width: 88, height: 91 };

    const body = `
      <rect x="90" y="92" width="${pillWidth}" height="40" rx="20" fill="none" stroke="${brand.accent}" stroke-opacity="0.38"/>
      <rect x="106" y="111" width="8" height="8" fill="${brand.accent}" fill-opacity="0.85" transform="rotate(45 110 115)"/>
      ${textPath(fonts.bodyMedium, pillLabel, { x: 124, y: 119, size: 15, letterSpacing: 2, fill: brand.accent, opacity: 0.92 })}
      ${titlePaths}
      ${textPath(fonts.bodyMedium, formatEventWhen(event), { x: 90, y: whenY, size: 25, fill: brand.text })}
      ${textPath(fonts.body, formatEventWhere(event), { x: 90, y: whenY + 34, size: 21, fill: brand.muted, opacity: 0.62 })}
      ${descriptionLines
          .map((line, index) =>
              textPath(fonts.body, line, {
                  x: 90,
                  y: whenY + 82 + index * 30,
                  size: 20,
                  fill: brand.subtle,
                  opacity: 0.5,
              }),
          )
          .join("")}
      <circle cx="${smallCenter.x}" cy="${smallCenter.y}" r="59" fill="${brand.surface}" fill-opacity="0.92"/>
      <circle cx="${smallCenter.x}" cy="${smallCenter.y}" r="59" fill="none" stroke="${brand.accent}" stroke-opacity="0.22"/>
      ${domainMark(fonts, { x: 90, y: 568 })}
    `;

    return {
        svg: wrapSvg(body),
        overlays: [
            {
                width: smallEmblem.width,
                height: smallEmblem.height,
                left: Math.round(smallCenter.x - smallEmblem.width / 2),
                top: Math.round(smallCenter.y - smallEmblem.height / 2),
            },
        ],
    };
};

// The bundled fonts have no emoji or pictograph coverage, so those glyphs would render as boxes.
const PICTOGRAPHS = /[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D\u20E3]/gu;

export const toPlainText = (html) =>
    String(html ?? "")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(PICTOGRAPHS, " ")
        .replace(/\s+/g, " ")
        .trim();

const capitalize = (value) => value.charAt(0).toUpperCase() + value.slice(1);

export const formatEventWhen = (event) => {
    // Event dates are Warsaw wall-clock values; formatting them as UTC keeps the printed time stable.
    const date = new Date(`${event.date.replace(" ", "T")}:00Z`);
    const datePart = date.toLocaleDateString("pl-PL", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    });
    const timePart = date.toLocaleTimeString("pl-PL", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
    });

    return capitalize(`${datePart}, ${timePart}`);
};

export const formatEventWhere = (event) => [event.location, event.address].filter(Boolean).join(" · ");

export const logoPath = LOGO_PATH;

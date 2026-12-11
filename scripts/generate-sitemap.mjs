import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { routes } from "../src/router/index.js";
import { upcomingEvents } from "../src/helpers/events.js";
import { SITE_URL } from "../src/site.js";
import { assertCnameMatches, normalizeSiteUrl } from "./lib/site.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const publicDir = path.join(rootDir, "public");
const distDir = path.join(rootDir, "dist");
const cnamePath = path.join(publicDir, "CNAME");
const outputPath = path.join(distDir, "sitemap.xml");
const robotsPath = path.join(distDir, "robots.txt");

function isSitemapRoute(route) {
    return route.path && !route.path.includes(":");
}

function isEventRoutePath(routePath) {
    return routePath.startsWith("/wydarzenie/");
}

function buildUrlEntry(siteUrl, routePath) {
    const location = routePath === "/" ? siteUrl : `${siteUrl}${routePath}`;

    return ["  <url>", `    <loc>${location}</loc>`, "  </url>"].join("\n");
}

async function main() {
    const cname = await readFile(cnamePath, "utf8");

    if (!process.env.SITE_URL) {
        assertCnameMatches(cname, SITE_URL);
    }

    const siteUrl = normalizeSiteUrl(process.env.SITE_URL ?? cname);
    const staticRoutePaths = routes
        .filter(isSitemapRoute)
        .map((route) => route.path)
        .filter((routePath) => !isEventRoutePath(routePath) && routePath !== "/404");
    const upcomingEventPaths = upcomingEvents.map((event) => `/wydarzenie/${event.slug}`);
    const routePaths = [...new Set([...staticRoutePaths, ...upcomingEventPaths])].sort((left, right) =>
        left.localeCompare(right),
    );

    const sitemap = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...routePaths.map((routePath) => buildUrlEntry(siteUrl, routePath)),
        "</urlset>",
        "",
    ].join("\n");

    await mkdir(distDir, { recursive: true });
    await writeFile(outputPath, sitemap, "utf8");

    const robots = ["User-agent: *", "Allow: /", "", `Sitemap: ${siteUrl}/sitemap.xml`, ""].join("\n");
    await writeFile(robotsPath, robots, "utf8");

    console.log(`Generated sitemap: ${outputPath}`);
    console.log(`Generated robots.txt: ${robotsPath}`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});

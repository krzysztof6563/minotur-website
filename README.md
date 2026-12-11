<p align="center">
    <img src=".github/assets/minotur.png" width="200" alt="Minotur — Chojnickie Stowarzyszenie Fantastyki i Popkultury" />
</p>

<h1 align="center">minotur.pl</h1>

<p align="center">
    <a href="https://github.com/krzysztof6563/minotur-website/actions/workflows/pages.yml"><img src="https://github.com/krzysztof6563/minotur-website/actions/workflows/pages.yml/badge.svg" alt="Deploy to GitHub Pages" /></a>
    <a href="https://github.com/krzysztof6563/minotur-website/actions/workflows/ci.yml"><img src="https://github.com/krzysztof6563/minotur-website/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
</p>

A statically prerendered site: a landing page with upcoming events, a calendar, event and gallery pages, an event archive, plus the info and contact sections.

All copy is in Polish, with per-page metadata, JSON-LD, a generated sitemap and a prerendered `404`.

## 🧰 Tech stack

| Layer      | Choice                                             |
| ---------- | -------------------------------------------------- |
| Framework  | Vue 3 (`<script setup>`) + Vue Router              |
| Build      | Vite with `vite-ssg` static prerendering           |
| Styling    | SCSS, self-hosted fonts                            |
| Events     | FullCalendar                                       |
| Images     | `vite-imagetools` + `sharp` for `.webp` conversion |
| Galleries  | `vue-easy-lightbox`                                |
| Formatting | Prettier, checked in CI                            |
| Tests      | `node --test`, run in CI                           |
| Runtime    | Node 22, pinned in `.nvmrc`                        |
| Local dev  | Docker Compose + `make`                            |

## 🌱 Getting started

You only need Docker with Compose.

```bash
make install   # build the image and install dependencies
make dev       # http://localhost:5173
```

The first start takes a while while the image builds; wait for Vite's "ready" line before opening the URL.

Rerun `make install` after `package.json` changes. Dependencies are reinstalled automatically when `package-lock.json` changes: the container checks the lockfile on start, and `make dev` recreates the container so it picks up the new install. Run `make` (or `make help`) to list every target.

### Make targets

| Target                | What it does                                                  |
| --------------------- | ------------------------------------------------------------- |
| `make help`           | List available targets                                        |
| `make install`        | Build the image and sync dependencies if the lockfile changed |
| `make dev`            | Run the dev server at http://localhost:5173                   |
| `make test`           | Run the unit tests                                            |
| `make validate-data`  | Validate `events.json` and `galleries.json`                   |
| `make format`         | Format source files with Prettier                             |
| `make new-event`      | Add an event to `src/data/events.json`                        |
| `make sync-galleries` | Convert gallery photos to `.webp` and update the image index  |
| `make og`             | Regenerate the Open Graph image for the site and every event  |
| `make icons`          | Regenerate favicons, app icons and `site.webmanifest`         |
| `make clean`          | Remove `dist`, the containers and the `node_modules` volume   |

## ✍️ Adding content

Events and galleries both live in JSON files in `src/data/`.

Galleries need the local tooling, because the photos have to be converted to `.webp`.

### Events

Run `make new-event` and answer the prompts.

The script asks for the same fields — name, slug, type, date and optional end date, location and address, link, tags and description — then inserts the validated entry at the top of `src/data/events.json`.

Edit the file afterwards to refine the description or tags.

Run `make validate-data` after editing by hand — it checks required fields, slugs, dates, event types and gallery image paths, and CI runs the same check.

The event page lives at `/wydarzenie/<slug>`. Past events are listed at `/wydarzenia/archiwum`; their pages stay reachable but are marked `noindex` for search engines.

### Share images

`public/og-image.png` is the link preview for the site; every event also gets its own card built from its name, type, date, place and a description snippet.

Run `make og` after adding or editing an event. The script renders `public/og-image.png` and `public/og/events/<slug>.png`, then rewrites `src/data/og-images.json` — that list is what the event page uses to pick its preview image, falling back to the site image when a card is missing.

Commit the generated PNGs and the JSON. Text is converted to vector outlines, so the output does not depend on fonts installed on the machine.

`make icons` regenerates `favicon.ico`, `favicon.png`, `apple-touch-icon.png`, the 192/512 PWA icons and `site.webmanifest` from `src/assets/logo.svg`.

### Galleries

1. Create `src/assets/images/galleries/<slug>/` and drop the photos in.
2. Run `make sync-galleries`. The script converts `.jpg`, `.jpeg`, `.png`, `.avif`, `.gif`, `.tif` and `.tiff` files to `.webp` (max 1600 px, quality 75) and merges the folder into `src/data/galleries.json` with an auto-generated title and image list.
3. Edit the new entry's `title` and `description`. To link the gallery to its event, add the event's slug as `eventSlug`; the gallery then links to the event, and the event page shows the gallery cover.

The folder name becomes the URL: `/galeria/<slug>`.

Re-running the script keeps the existing order, swaps non-webp entries for their `.webp` twins and only appends genuinely new photos, so curated entries survive.

Commit both the converted `.webp` files and `src/data/galleries.json`; CI fails if they drift.

`.heic` files have to be converted by hand first.

## 🗂️ Project structure

```text
.
├── public/          # served as-is: CNAME, icons, og-image.png, og/events/
├── scripts/         # data validation, event helper, gallery sync, OG/icons, sitemap + robots
├── src/
│   ├── assets/      # logo, fonts, photos
│   ├── components/  # UI building blocks
│   ├── data/        # events.json and galleries.json
│   ├── pages/       # route views
│   ├── router/      # routes generated from the data files
│   ├── site.js      # site URL and name shared by the app and build scripts
│   └── style.scss   # global styles
├── test/            # unit tests, run with node --test
├── Makefile         # developer shortcuts
└── vite.config.js
```

## 🚀 Deployment

Pushing to `main` triggers GitHub Actions:

- **CI** (`ci.yml`) validates the JSON data, runs the unit tests, checks formatting with `npm run format:check`, and re-runs `sync:galleries`.
- **Deploy** (`pages.yml`) runs `npm run build` — `vite-ssg` prerendering plus `sitemap.xml` generation — and publishes `dist/` to GitHub Pages.

The custom domain comes from `public/CNAME` (`minotur.pl`); the build writes `robots.txt` next to the generated sitemap and fails if `CNAME` disagrees with `SITE_URL` in `src/site.js`.

No manual build step is needed for deployment.

---

Live site: [minotur.pl](https://minotur.pl) · [Facebook](https://www.facebook.com/minotur.chojnice) · [Instagram](https://www.instagram.com/minotur.chojnice)

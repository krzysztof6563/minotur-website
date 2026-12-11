<p align="center">
    <img src=".github/assets/minotur.png" width="200" alt="Minotur — Chojnickie Stowarzyszenie Fantastyki i Popkultury" />
</p>

<h1 align="center">minotur.pl</h1>

<p align="center">
    Website of <strong>Minotur</strong> — the Chojnice association for fantasy and pop culture.
</p>

<p align="center">
    <a href="https://github.com/krzysztof6563/minotur-website/actions/workflows/pages.yml"><img src="https://github.com/krzysztof6563/minotur-website/actions/workflows/pages.yml/badge.svg" alt="Deploy to GitHub Pages" /></a>
    <a href="https://github.com/krzysztof6563/minotur-website/actions/workflows/ci.yml"><img src="https://github.com/krzysztof6563/minotur-website/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
</p>

A statically prerendered site: a landing page with upcoming events, a calendar, event and gallery pages, plus the info and contact sections. All copy is in Polish, with per-page metadata, JSON-LD, a generated sitemap and a prerendered `404`.

## Tech stack

| Layer      | Choice                                             |
| ---------- | -------------------------------------------------- |
| Framework  | Vue 3 (`<script setup>`) + Vue Router              |
| Build      | Vite with `vite-ssg` static prerendering           |
| Styling    | SCSS, self-hosted fonts                            |
| Events     | FullCalendar                                       |
| Images     | `vite-imagetools` + `sharp` for `.webp` conversion |
| Galleries  | `vue-easy-lightbox`                                |
| Formatting | Prettier, checked in CI                            |
| Local dev  | Docker Compose + `make`                            |

## Getting started

You only need Docker with Compose — Node is not required on the host.

```bash
make install   # build the image and install dependencies
make dev       # http://localhost:5173
```

The first start takes a while while the image builds; wait for Vite's "ready" line before opening the URL. Rerun `make install` after `package.json` changes. Run `make` (or `make help`) to list every target.

### Make targets

| Target                | What it does                                                 |
| --------------------- | ------------------------------------------------------------ |
| `make help`           | List available targets                                       |
| `make install`        | Build the image and install dependencies                     |
| `make dev`            | Run the dev server at http://localhost:5173                  |
| `make format`         | Format source files with Prettier                            |
| `make new-event`      | Add an event to `src/data/events.json`                       |
| `make sync-galleries` | Convert gallery photos to `.webp` and update the image index |
| `make clean`          | Remove `dist`, the containers and the `node_modules` volume  |

## Adding content

Events and galleries both live in JSON files in `src/data/`. Events can also be added from the GitHub website; galleries need the local tooling, because the photos have to be converted to `.webp`.

### Events

#### From the GitHub website

No Docker or local checkout is needed, so this works from a phone browser.

1. Open [`src/data/events.json`](src/data/events.json) on GitHub and click the pencil icon.
2. Copy an existing entry, paste it anywhere in the list and edit it — the site sorts events by date, so the position in the file does not matter.
3. Commit to `main`.

Fields:

- `slug` — URL segment, lowercase with hyphens, must be unique;
- `name`, `location`, `address`;
- `date` — `"YYYY-MM-DD HH:MM"`, Warsaw time;
- `eventLink` — URL or `null`;
- `type` — `rpg`, `video-games`, `prel`, `larp` or `other`;
- `description` — HTML, e.g. `<p>…</p>`;
- `tags` — list of strings.

`src/data` is excluded from Prettier, so indentation does not matter, but the file must stay valid JSON (quotes, commas). If a deploy fails, check the Actions tab — the previously deployed version stays live.

#### Locally

Run `make new-event` and answer the prompts. The script asks for the same fields — name, slug, type, date, location and address (prefilled with Komnata Kości), link, tags and description — then inserts the validated entry at the top of `src/data/events.json`. Edit the file afterwards to refine the description or tags.

Either way, the event page lives at `/wydarzenie/<slug>`.

### Galleries

1. Create `src/assets/images/galleries/<slug>/` and drop the photos in.
2. Run `make sync-galleries`. The script converts `.jpg`, `.jpeg`, `.png`, `.avif`, `.gif`, `.tif` and `.tiff` files to `.webp` (max 1600 px, quality 75) and merges the folder into `src/data/galleries.json` with an auto-generated title and image list.
3. Edit the new entry's `title` and `description`.

The folder name becomes the URL: `/galeria/<slug>`. Re-running the script keeps the existing order, swaps non-webp entries for their `.webp` twins and only appends genuinely new photos, so curated entries survive. `.heic` files have to be converted by hand first.

## Project structure

```text
.
├── public/          # served as-is: CNAME, favicon, OG image, robots.txt
├── scripts/         # event helper, gallery sync, sitemap generator
├── src/
│   ├── assets/      # logo, fonts, photos
│   ├── components/  # UI building blocks
│   ├── data/        # events.json and galleries.json
│   ├── pages/       # route views
│   ├── router/      # routes generated from the data files
│   └── style.scss   # global styles
├── Makefile         # developer shortcuts
└── vite.config.js
```

## Deployment

Pushing to `main` triggers GitHub Actions:

- **CI** (`ci.yml`) checks formatting with `npm run format:check`.
- **Deploy** (`pages.yml`) runs `npm run build` — `vite-ssg` prerendering plus `sitemap.xml` generation — and publishes `dist/` to GitHub Pages.

The custom domain comes from `public/CNAME` (`minotur.pl`), and `public/robots.txt` points crawlers at the generated sitemap. No manual build step is needed for deployment.

---

Live site: [minotur.pl](https://minotur.pl) · [Facebook](https://www.facebook.com/minotur.chojnice) · [Instagram](https://www.instagram.com/minotur.chojnice)

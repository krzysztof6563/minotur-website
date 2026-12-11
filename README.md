# minotur.pl

## Development

Install `docker` with `compose`.
Then use the `Makefile` targets:

- `make install` — build the image and install dependencies (rerun after `package.json` changes)
- `make dev` — dev server at http://localhost:5173
- `make new-event` — add an event interactively
- `make sync-galleries` — convert gallery images to `.webp` and regenerate `src/data/galleries.json`
- `make format` — format source files with Prettier
- `make format-check` — verify formatting without changing files
- `make clean` — remove `dist`, containers and the `node_modules` volume

## Adding content

### Event

Run `make new-event` and answer the prompts.
It appends a correctly shaped entry to `src/data/events.json`;
edit that file afterwards to refine the description or tags.

### Gallery

1. Create `src/assets/images/galleries/<slug>/` and drop photos in — any
   `.jpg`, `.png`, `.avif` or `.gif` is converted to `.webp` automatically.
2. Run `make sync-galleries`. The folder is added to
   `src/data/galleries.json` with an auto-generated title and image list.
3. Edit the new entry's `title` and `description` if needed.

The folder name becomes the URL: `/galeria/<slug>`.

## Deployment

GitHub Actions builds on the runner and publishes to GitHub Pages.

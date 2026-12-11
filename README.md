# minotur.pl

## Development

Install `docker` with `compose`.
Then use the `Makefile` targets:

- `make install` — build the image and install dependencies (rerun after `package.json` changes)
- `make dev` — dev server at http://localhost:5173
- `make sync-galleries` — regenerate `src/data/galleries.json`
- `make clean` — remove `dist`, containers and the `node_modules` volume

## Deployment

GitHub Actions builds on the runner and publishes to GitHub Pages.

.DEFAULT_GOAL := help

.PHONY: help install dev test validate-data new-event sync-galleries og icons format clean

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'

install: ## Build the image and sync dependencies if the lockfile changed
	docker compose build
	docker compose run --rm dev true

dev: ## Start dev server at http://localhost:5173
	docker compose up --force-recreate dev

test: ## Run unit tests
	docker compose run --rm dev npm test

validate-data: ## Validate events.json and galleries.json
	docker compose run --rm dev npm run validate:data

new-event: ## Add an event (interactive)
	docker compose run --rm dev npm run new:event

sync-galleries: ## Convert images to .webp and regenerate src/data/galleries.json
	docker compose run --rm dev npm run sync:galleries

og: ## Regenerate Open Graph images for the site and every event
	docker compose run --rm dev npm run generate:og

icons: ## Regenerate favicons, app icons and site.webmanifest
	docker compose run --rm dev npm run generate:icons

format: ## Format source files with Prettier
	docker compose run --rm dev npm run format

clean: ## Remove build output, containers and the dependency volume
	rm -rf dist
	docker compose down -v --rmi local
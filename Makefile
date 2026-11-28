SHELL := /bin/bash

.PHONY: dev test test-parity build down nuke

dev:  ## Full stack (api + web + postgres + minio) via docker compose
	docker compose up --build

test:  ## All unit + integration tests (engine + web + api)
	pnpm test

test-parity:  ## Full parity (single + multi SKU); writes reports/*.md
	pnpm test:parity && pnpm --filter @loadplot/engine run parity:multi 2000 ci-multi

build:  ## Prod web + api image
	pnpm --filter web build
	docker build -t loadplot-api ./apps/api

down:
	docker compose down

nuke:  ## Wipe volumes (db, minio) — destroys local data
	docker compose down -v

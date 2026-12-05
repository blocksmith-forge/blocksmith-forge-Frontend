.PHONY: install build test coverage lint typecheck check dev deploy

install:
	npm ci

build:
	npm run build

test:
	npm run test

coverage:
	npm run coverage

lint:
	npm run lint
	npm run typecheck

check: lint coverage build

dev:
	npm run dev

deploy:
	npx vercel --prod

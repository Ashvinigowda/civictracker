.PHONY: help demo dev frontend backend yolo install test lint typecheck build

help:
	@echo "CivicTrack AI - Available Make Targets"
	@echo "  make demo       Start YOLO, Backend, and Frontend and open http://localhost:8080"
	@echo "  make dev        Start YOLO, Backend, and Frontend without opening a browser"
	@echo "  make frontend   Start only the Vite frontend (:8080)"
	@echo "  make backend    Start only the Express backend (:5000)"
	@echo "  make yolo       Start only the Flask YOLO AI service (:5001)"
	@echo "  make install    Install frontend, backend, and Python dependencies"
	@echo "  make test       Run frontend, backend, and YOLO service unit tests"
	@echo "  make lint       Run ESLint on the frontend"
	@echo "  make typecheck  Run TypeScript type checking"
	@echo "  make build      Build the production frontend bundle"

demo:
	node scripts/demo.mjs

dev:
	node scripts/demo.mjs --no-open

frontend:
	pnpm run dev

backend:
	node server/index.js

yolo:
	python yolo-service/app.py

install:
	pnpm install --frozen-lockfile
	cd server && npm install
	pip install -r yolo-service/requirements.txt

test:
	pnpm test
	cd server && npm test
	python -m pytest yolo-service/test_app.py -v

lint:
	pnpm run lint

typecheck:
	pnpm exec tsc --noEmit

build:
	pnpm run build

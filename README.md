# TORQUE

TORQUE is a browser-based maritime training simulator. The existing static home, environment, and Mayday experiences remain available with their original scripts, styles, and assets. A React learning roadmap and an optional Express/MongoDB API have been added alongside them.

## Technology

- Existing TORQUE experience: HTML, CSS, and browser JavaScript
- Learning roadmap: React 18, React Router, Vite
- API: Node.js 20+, Express 4
- Optional persistence: MongoDB with Mongoose

## Prerequisites

- Node.js 20 or newer and npm
- MongoDB connection string only if persistent topic storage is wanted

## Install

```sh
npm install
```

## Run locally

In one terminal, start the API:

```sh
npm run dev:api
```

In another terminal, start the Vite frontend:

```sh
npm run dev
```

Open `http://localhost:5173/` for the existing home page or `http://localhost:5173/roadmap.html` for the React roadmap. The Vite development server proxies `/api` requests to `http://localhost:3001`.

The roadmap API works without MongoDB and serves the bundled curriculum dataset. To enable MongoDB:

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` to a MongoDB database connection string.
3. Optionally set `FRONTEND_ORIGIN` and `PORT`.
4. Start the API. It creates missing roadmap documents from the bundled dataset; existing topic documents are not overwritten.

Do not commit `.env` or use a real credential in source control.

## API

- `GET /api/health`
- `GET /api/categories`
- `GET /api/topics`
- `GET /api/topics?category=react&q=hooks`
- `GET /api/topics/:id`

See [API reference](./docs/API_REFERENCE.md) for response examples, errors, and Postman instructions.
See the [migration report](./docs/MIGRATION_REPORT.md) for the implemented scope and remaining work.

## Build and checks

```sh
npm test
npm run build
```

Production build assets are written to `dist/`. With MongoDB configured, run `npm start` to start the API and serve the built frontend. Without MongoDB, the same server uses the bundled curriculum data.

## Project layout

```text
backend/src/       Express application, routes, server, and Mongoose model
docs/              Roadmap and learning guides
mayday/            Existing Mayday experience
shared/            Shared roadmap dataset
src/               React roadmap entry and styles
assets/            Existing static media
```

## Limitations

- The existing three experiences remain static HTML/JavaScript pages; this delivery adds the React roadmap without rewriting their working interactions or CSS.
- Progress is stored in this browser's local storage; there are no accounts or cross-device progress sync.
- MongoDB is optional; the API uses bundled topic data when no database URI is configured.
- The roadmap is educational material and does not replace operational maritime or security guidance.

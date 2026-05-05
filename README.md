# Live cursors

A small real-time demo: move your cursor and see other participants in the same room over a WebSocket.

## Requirements

- **Node.js 20.19+** (see `client/package.json` `engines`)

## Setup

From the **repository root**:

```bash
npm install
```

This uses npm workspaces and installs dependencies for `client` and `server`.

## Environment

**Client** (Vite):

1. Copy `client/.env.example` to `client/.env.local`.
2. Set `VITE_WS_URL` to the WebSocket URL of your server. For local development with the default server port:

   `VITE_WS_URL=ws://localhost:8000`

**Server** (optional):

- Create `server/.env` if you need to override the port. The server defaults to **8000** when `PORT` is unset.
- If you change the port, set `VITE_WS_URL` on the client to match (same host, new port).

## Run (recommended)

From the **repository root**:

```bash
npm run dev
```

This starts the WebSocket server and the Vite dev app together. By default:

- **WebSocket server:** port **8000** (unless you set `PORT` in `server/.env`)
- **Vite:** port **5173** (check the terminal output; Vite may choose another port if 5173 is in use)

Open the local URL Vite prints in the browser.

## Run (alternative)

In two terminals:

```bash
cd server && npm run dev
```

```bash
cd client && npm run dev
```

## Production build (client)

```bash
npm run build -w client
```

Preview the static build locally:

```bash
npm run preview -w client
```

## Troubleshooting

- If dependencies or the lockfile look out of date after pulling changes, from the repo root run `rm -rf node_modules && npm install` (and remove any stale per-package `node_modules` if you had an older layout).

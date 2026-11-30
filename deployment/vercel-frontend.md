# Playground deployment

Vercel serves the editor as a static frontend. Both Vercel project configurations
set `PLAYGROUND_FRONTEND_ONLY=1` when building it. Users can edit code and
navigate Help while the compiler service is offline. Ordinary local builds
still use the Rust backend.

The personal site serves the same frontend at
`/research/partial-borrows-in-rust/`. Its Vercel rewrites serve the editor
and assets from the playground deployment. For a website preview, build the
frontend from `ui/frontend` with `PLAYGROUND_FRONTEND_ONLY=1 pnpm run build`.

## Hetzner backend

The two Vercel configurations set `PLAYGROUND_BACKEND_URL` to
`https://5-222-43-4.sslip.io`. This hostname resolves to the server at
`5.222.43.4`. The browser connects directly to the backend over HTTPS and uses
`wss://5-222-43-4.sslip.io/websocket` to stream output. The personal site can
keep its existing frontend rewrites.

From the repository root on the server, with Docker Compose installed, run:

```sh
docker compose -f deployment/compose.hetzner.yaml up -d --build
docker compose -f deployment/compose.hetzner.yaml logs -f
```

This builds the web service. At startup it pulls the prebuilt compiler image and
tags it for the playground channels. If you already loaded
`playground-backend:local` from your workstation, use `--no-build` instead of
`--build`. Caddy forwards requests to the backend on the Compose network and
obtains and renews the HTTPS certificate. Allow inbound TCP ports 80 and 443.
Port 3000 stays on the private network.

Check the public endpoint before redeploying the frontend on Vercel:

```sh
curl -fsS -o /dev/null -w '%{http_code}\n' https://5-222-43-4.sslip.io/health
```

Expect `200`. On the hosted editor, open the browser's Network tab and click
Run. The `websocket` connection should use the Hetzner hostname and receive
`wsExecuteStdout` messages for a program that prints output.

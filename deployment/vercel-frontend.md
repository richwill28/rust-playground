# Playground deployment

Vercel serves the editor as a static frontend. Both Vercel project configurations
set `PLAYGROUND_FRONTEND_ONLY=1` when building it. Users can edit code and
navigate Help while the compiler service is offline. Ordinary local builds
still use the Rust backend.

The personal site serves the same frontend at
`/research/partial-borrows-in-rust/`. Its Vercel rewrites serve the editor
and assets from the playground deployment. For a website preview, build the
frontend from `ui/frontend` with `PLAYGROUND_FRONTEND_ONLY=1 pnpm run build`.

When a backend is available, configure its public API routes and WebSocket
connection before enabling backend features in the hosted build.

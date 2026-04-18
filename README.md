# DS-4 STILLPOINT

Solo deck-building + worker placement card game for [Gamedev.js Jam 2026](https://gamedev.js/jam/) (theme: MACHINES). Set on Helene, a Trojan moon of Dione in Saturn's system.

See [docs/ds4-champollion-gdd.md](docs/ds4-champollion-gdd.md) for the full Game Design Document and [CLAUDE.md](CLAUDE.md) for contributor / agent guidance.

## Development

```sh
npm install
npm run dev          # start Vite dev server
npm run build        # type-check + production build into dist/
npm run preview      # serve dist/ locally
npm run typecheck    # tsc --noEmit
```

## Deploy to itch.io

Uses [butler](https://itch.io/docs/butler/) (itch.io's CLI).

1. Install butler: <https://itch.io/docs/butler/installing.html>
2. `butler login` once on your machine.
3. Copy `.env.example` to `.env` and fill in `ITCH_TARGET` + `ITCH_CHANNEL`.
4. `npm run deploy:itch` — builds, zips `dist/`, and pushes the zip to itch via butler.

`npm run pack:itch` produces `ds4-stillpoint-web.zip` without uploading, for manual upload through the itch.io web UI.

## Project Status

The working prototype lives at [src/App.jsx](src/App.jsx) — ~1900 lines of inline-styled React that will be decomposed per the architecture plan in [CLAUDE.md](CLAUDE.md). Phase 1 (this scaffolding) keeps the prototype intact so the game runs. Phase 2 extracts `lib/`, stores, and the atomic-design component tree.

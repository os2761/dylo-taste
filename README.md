# Dylo Taste — onboarding page

A standalone, no-login web page: a personalized greeting → a 4-step taste
questionnaire → a completion screen with a share action. It is the destination
of a tokenized link sent by the campaign email. Answers are saved to Supabase
via a single Edge Function.

> **Migrating this into Manus / your own Supabase?** Read **[HANDOFF.md](HANDOFF.md)** first — it has the full architecture, the contracts, and step-by-step setup.

## Stack
- Vite + React 19 + TypeScript (frontend; no DB client in the browser)
- Supabase: Postgres (`taste_members`, `taste_profiles`) + one Edge Function (`taste`)

## Run locally
```
npm install
cp .env.example .env        # set VITE_TASTE_FN_URL to your deployed function
npm run dev                 # http://localhost:3001
```
There is no login. To reach the flow locally without a real token, append
`?test=1` (or set `VITE_SHOW_TEST_ENTRY=true`) — a dev-only entry screen lets
you enter a name/email. In production the page expects a token in the URL
(`?t=...`) and greets the member by name with no input fields.

## Build
```
npm run build               # -> dist/
npm run preview
```

## Layout
- `index.html`, `index.tsx` — entry
- `src/App.tsx` — screen orchestration (greeting → steps → completion)
- `src/identity.ts` — **token parsing** (the integration seam) + the dev-flag
- `src/screens/` — Greeting, Expired, and the dev-only test entry
- `src/steps.tsx`, `src/content.ts` — the 4 questions + completion + copy
- `src/components.tsx`, `src/styles.css` — layout (centered sheet, dark + warm glow) and UI
- `supabase/schema.sql` — tables (RLS on, no anon policies)
- `supabase/functions/taste/index.ts` — the save endpoint

# HANDOFF — rebuilding the Dylo taste onboarding in Manus

This repo is the **onboarding page** users land on after clicking the link in the
campaign email. This document is for migrating it into **your** stack (Manus +
your own Supabase), where you already own the foodie-test quiz, the email send,
the link/token, and the database.

## 1. How it fits the funnel

```
Manus: foodie test  ──►  capture email  ──►  send email with link (carries a token)
                                                        │
                                                        ▼
                                        THIS PAGE  (greeting → 4 steps → done)
                                                        │  POST answers
                                                        ▼
                                            Supabase: taste_members + taste_profiles
```

You own everything except this page. To migrate: stand up the two tables and the
one Edge Function in **your** Supabase, host this frontend, and make Manus
generate the link/token in the format this page expects (below).

## 2. Repo map
- Root — the Vite + React frontend (the page itself).
- `src/identity.ts` — **the integration seam**: parses the token from the URL.
- `supabase/schema.sql` — the two tables (RLS on, no anon policies).
- `supabase/functions/taste/index.ts` — the single save endpoint.
- `README.md` — run/build instructions.

## 3. The contracts (the important part)

### a) Link / token  — Manus generates this
The page reads `?t=<token>` from the URL. **Interim format** (what's implemented
now): `t = base64url(JSON.stringify({ name, email }))`, decoded in
`src/identity.ts → resolveInitialIdentity()`. The greeting personalizes from
`name`; `email` is the key used when saving.

⚠️ **Harden before launch.** The interim token is not signed/encrypted, so email
is recoverable from the URL and links are forgeable. For production, switch to
either:
- an **opaque random token** you store in your DB at send time and resolve
  server-side (no PII in the URL), or
- a **signed/encrypted token** (e.g. HMAC or AES) that the page/function verifies.

Whichever you choose, update `resolveInitialIdentity()` to parse it. This is the
only frontend change needed for the real token.

### b) Frontend seam
- `src/identity.ts` is the single place that turns the URL token into
  `{ name, email }`. Swap its internals for your real token; nothing else changes.
- Set `VITE_TASTE_FN_URL` to your deployed Edge Function URL.
- The frontend never imports a DB client; it only `fetch`es the function.
- Identity travels in the **POST body**, never added to the URL by the page.

### c) Edge Function `taste`  (`supabase/functions/taste/index.ts`)
- `POST { email, name, patch }` → upsert `taste_members` by `email` → whitelist
  the patch fields → upsert `taste_profiles` keyed by `member_id`.
- Whitelisted patch fields only: `food_philosophy`, `worth_it_factors`,
  `travel_distance`, `extra`, `last_step`, `completed_at`.
- Deploy with `--no-verify-jwt` (this page has no login).
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are **auto-injected** by Supabase
  — do not set them. Set `TASTE_ALLOWED_ORIGIN` to your web origin (CORS).
- ⚠️ **Gate it before public launch.** It currently accepts any `{email,name}`.
  Once your token format is set, validate the token in the function (or only
  accept requests carrying a valid token) so arbitrary rows can't be written.

### d) Database (`supabase/schema.sql`)
- `taste_members` — one row per email (`id`, `email` unique, `name`,
  `is_founding_member`, `source`, `created_at`). Self-provisioned on first save.
- `taste_profiles` — keyed by `member_id`; promoted columns `food_philosophy`,
  `worth_it_factors text[]`, `travel_distance`, plus `extra jsonb`, `last_step`,
  `completed_at`.
- **Note:** the Step-3 answer (fit vs discovery) is stored as
  `taste_profiles.extra.discovery_balance` (in the JSONB column, not a promoted
  column). Promote it to its own column later if you want to segment on it.
- RLS is ON with **no** anon policies — only the service role (used by the Edge
  Function) can read/write. The browser cannot touch these tables directly.

## 4. Setup in your Supabase (step by step)
1. **Schema:** run `supabase/schema.sql` in your project's SQL editor.
2. **Function:** `supabase functions deploy taste --no-verify-jwt`.
3. **Secrets:** `supabase secrets set TASTE_ALLOWED_ORIGIN=https://<your-domain>`
   (the service-role/URL secrets already exist automatically).
4. **Frontend env:** set `VITE_TASTE_FN_URL` to
   `https://<your-project-ref>.supabase.co/functions/v1/taste`.
5. **Host the frontend:** `npm install && npm run build` → deploy `dist/`
   (Vercel, Netlify, or via Manus). Or run inside Manus directly.
6. **Manus link/token:** after capturing the email, generate the link with the
   token in the format from §3a and put it in the campaign email.

## 5. The flow + exact copy
- **Greeting** (token identity, no fields): eyebrow "Founding member · You're in";
  headline "Let's find the places that feel right for you, {name}."; body "Four
  quick questions about what you value in a place. We'll use your answers to
  choose recommendations that fit your taste - not just what's popular. Takes
  about two minutes."; primary **Begin**.
- **Step 1** — how important is what they serve vs the overall experience (pick 1).
- **Step 2** — what makes a place worth your time (pick exactly 2).
- **Step 3** — balance fit vs discovery (pick 1) → `extra.discovery_balance`.
- **Step 4** — how far you'll go for the right place (pick 1).
- **Completion** — green "Profile complete"; "Your first Dylo recommendations are
  on the way."; body; "Keep an eye on your inbox - your first lands soon.";
  "Share the quiz" → `https://realfoodie.co/`.

Verbatim strings live in `src/screens/GreetingScreen.tsx`, `src/content.ts`, and
`src/steps.tsx`. The visual source of truth is `dylo-flow-reference.html` (kept
by the founders; add it here if you want it in-repo).

## 6. Local / dev
No login. Reach the flow without a real token via `?test=1` or
`VITE_SHOW_TEST_ENTRY=true` — a dev-only entry screen collects a name/email. It
is **off by default** and never renders in production (which shows an
"expired link" screen when there's no token).

## 7. Security checklist (before public launch)
- [ ] Replace the interim token with a signed/opaque one (no PII in the URL).
- [ ] Gate the `taste` function behind that token (reject untokened writes).
- [ ] Lock `TASTE_ALLOWED_ORIGIN` to your real domain.
- [ ] Keep the service-role key server-side only (never in the frontend bundle).

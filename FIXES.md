# What changed (Dec 2026)

## Run it
1. `npm install` (adds the two self-hosted font packages)
2. `npm run dev`

## Setup checklist
- **MongoDB Atlas → Network Access:** add your current IP (or `0.0.0.0/0` while testing). If Atlas can't be reached you now get a clear error instead of a 30-second hang.
- **Google Cloud → OAuth client → Authorized redirect URIs:** add `http://localhost:3000/api/google/callback` (and your live domain's version) for "Connect Gmail".
- **Google Cloud → Authorized JavaScript origins:** add `http://localhost:3000` for the "Sign in with Google" button.
- Optional: `GEMINI_MODEL=gemini-3.5-flash` / `GEMINI_FALLBACK_MODEL=gemini-3.1-flash-lite` in `.env.local` to override the AI models.

## Fixes
- **MongoDB login:** one shared connection (`lib/db.js`) instead of a new one on every reload, 8s timeouts, automatic retry with public DNS when `mongodb+srv` lookup fails (common on Windows / Jio / Airtel), unique index on user email, clear error messages.
- **Login required:** `middleware.js` blocks every `/dashboard` page on the server; all API routes except login/register, public demo links and the demo contact form now return 401 without a session. Sessions use an httpOnly cookie plus the existing token.
- **Gemini:** `gemini-2.0-flash` (shut down 1 Jun 2026) and `gemini-2.5-flash` (shut down 16 Oct 2026) replaced — this is why every AI feature was falling back.
- **CRM pipeline:** `PATCH /leads/:id`, `DELETE /leads/:id`, `POST /leads/:id/score` were missing, so dragging cards, notes, favourites and re-scoring all failed. Added, plus a stage picker in the lead sheet (drag-and-drop doesn't work on phones).
- **Demo pipeline:** `/demo/generate` returned a shape the preview couldn't read (crash). It now always returns a full site (trade template + Gemini copy), saves it, and "Publish" gives a real shareable link at `/demo/<id>`.
- **Calling:** all `/calls*` endpoints were missing and the module read the wrong token key. Added endpoints, the empty `CallQueue` and scheduler files.
- **WhatsApp / Campaigns:** `/whatsapp/stats`, `/campaigns`, `/campaign/create` were missing; Campaigns page was an empty file; wrong token key; AI message button was fake. All fixed.
- **Gmail connect:** tokens were logged and thrown away; now saved to the user. Email "Send" used the wrong field name.
- **Outreach page** was a "coming soon" placeholder — now lists saved leads and opens the outreach generator.
- Missing `lib/outreach-prompts.js`, empty `app/api/contact/route.js` (was blocking the demo contact form), missing `lib/calling/scheduler`.
- Lead search: more categories mapped correctly (clinic, doctor, lawyer, bakery, pet shop…), parallel requests.
- Stats are real per-user numbers (the trend chart was random).

## Design
New look across landing, login/register, dashboard shell, overview, pipeline and the demo websites: navy + marigold, Bricolage Grotesque + IBM Plex Sans, mobile bottom navigation.

## Speed (second pass)
- `npm run dev` now uses Turbopack. Lead Finder's first load went from ~10.6s to ~3s; repeat loads from ~0.5s to ~0.1s. Use `npm run dev:webpack` if you ever need the old compiler.
- The single 1,200-line `app/api/[[...path]]/route.js` is split into one file per endpoint, so each one compiles and loads only what it needs (Gmail's `googleapis` and Google sign-in load only on those routes):
  - `app/api/auth/[action]` — register, login, google, logout, me, profile, config
  - `app/api/google/[action]` — Gmail connect, callback, disconnect
  - `app/api/leads`, `leads/search`, `leads/score`, `leads/enrich`, `leads/[id]`, `leads/[id]/score`
  - `app/api/outreach/generate`, `outreach/send-email`
  - `app/api/demo/generate`, `demo/save-local`, `demo/[id]`, `demos`, `deployments`, `contact`
  - `app/api/whatsapp/[action]`, `campaigns`, `campaign/create`
  - `app/api/calls`, `calls/[action]`, `stats`
  - Shared code lives in `lib/server/` (http helpers + login check, scoring, demo builder, calls, Geoapify categories).
  - `app/api/[[...path]]/route.js` now only answers the `/api` health check and returns 404 for unknown paths.
- The demo preview imported all ~1,500 icons; it now imports only the ~70 the templates use (`lib/demoTemplates/icons.js`).
- `next.config.js`: removed file polling every 2 seconds and the setting that threw away compiled pages after 50 seconds (both forced constant recompiles), and lucide, recharts, framer-motion, date-fns and lodash now load only the parts each page uses.

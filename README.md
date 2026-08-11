# NHPRI Initiative Prioritizer · EMIDS

Interactive prioritization app in the style of the PartsSource Scope Prioritizer.
Stakeholders rate 9 NHPRI initiatives on **Business Priority** and **Readiness**,
and the app generates a live Priority Map (Act Now / Quick Win / Build Foundation / Defer),
gap-score ranking, and a suggested EMIDS engagement scope. Each stakeholder can
capture rationale per rating and export their assessment as JSON for later
consensus/variance aggregation.

Stack: Vite + React 18 + Tailwind CSS 3. No backend, no environment variables.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

## Deploy to Vercel

**Option A — Vercel CLI (fastest)**

```bash
npm i -g vercel
vercel             # from the project root; accept defaults
vercel --prod      # promote to production
```

**Option B — GitHub + Vercel dashboard (recommended for updates)**

1. Push this folder to a GitHub repo.
2. In vercel.com → Add New → Project → import the repo.
3. Vercel auto-detects Vite. Defaults are correct:
   - Build command: `vite build`
   - Output directory: `dist`
4. Deploy. Every git push redeploys automatically.

## Customize for another client

All content lives in the `CONFIG` object at the top of `src/App.jsx`:

- `client`, `title`, `subtitle` — branding text
- `tracks[].initiatives[]` — the initiative catalog (id, name, detail, tag)
- `stakeholderRoles` — the "I am rating as…" dropdown
- `dimensions` — axis labels (e.g., swap Business Priority for Urgency)
- `highThreshold` — where "high" begins on the 1–5 scale (default 3.5)
- `TAG_COLORS` — add colors for new initiative-type tags

No component code changes are needed to re-skin for Senderra, PartsSource, etc.

## Roadmap (v2 candidates)

- Aggregation view: import multiple stakeholder JSON exports → consensus scores,
  stakeholder variance flags, alignment-risk warnings
- Persistence (Supabase / Vercel KV) with per-stakeholder links
- PDF/PPT export of the priority map and suggested scope

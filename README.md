# Sonic Atelier

The Digital Gallery of Sound — a curated music platform built with React, Vite, Tailwind, shadcn/ui, Supabase and Stripe.

## Stack

- **Vite 5** + **React 18** + **TypeScript**
- **Tailwind CSS** + **shadcn/ui** components
- **React Router v6** for routing
- **TanStack Query** for data
- **Supabase** for auth
- **Stripe** for subscription payments
- **Vitest** + **Playwright** for tests

## Prerequisites

- Node.js **>= 18** (tested on Node 20+)
- npm (or pnpm / yarn)
- A free Supabase project — https://supabase.com
- (Optional) A Stripe test account for the subscription flow

## Setup

1. Clone or download the repo:

   ```bash
   git clone https://github.com/3orbi/Sonic-Music.git
   cd Sonic-Music
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy the env template and fill in your own keys:

   ```bash
   cp .env.example .env
   ```

   Then edit `.env`:

   ```env
   VITE_SUPABASE_URL=https://<your-project>.supabase.co
   VITE_SUPABASE_ANON_KEY=<your-anon-key>
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_<your-key>
   ```

   - Get the Supabase URL + anon key from your project's **Settings → API**.
   - Stripe key is optional — payment buttons will simply be inert without it.

4. Run the dev server:

   ```bash
   npm run dev
   ```

   Open **http://localhost:8080/**.

## Available scripts

| Command           | What it does                              |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Start the Vite dev server on port 8080    |
| `npm run build`   | Production build to `dist/`               |
| `npm run preview` | Serve the production build locally        |
| `npm run lint`    | Run ESLint                                |
| `npm test`        | Run Vitest unit tests                     |

## Project structure

```
src/
├── components/      Reusable UI (Navbar, MiniPlayer, shadcn primitives)
├── contexts/        Auth, Player, Subscription providers
├── data/            Static music dataset
├── hooks/           Custom React hooks
├── lib/             Supabase + Stripe clients, utils
├── pages/           Routed pages (Index, Discover, Login, Pricing, Artist…)
└── main.tsx         App entry
```

## Notes

- The app degrades gracefully if `VITE_SUPABASE_*` keys are missing: auth-protected routes won't work but the rest of the UI renders.
- Album artwork is fetched live from the iTunes Search API (no key required).

## Troubleshooting

- **Port 8080 already in use** → edit `vite.config.ts` and change `server.port`.
- **Project path contains spaces** → known issue with Vite + esbuild dep scan and Tailwind PostCSS. Move the project to a path without spaces.

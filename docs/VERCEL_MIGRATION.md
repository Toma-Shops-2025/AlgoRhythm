# Netlify → Vercel migration

AlgoRhythm, ViralSnap, and MyRunner are TanStack Start apps that use **Nitro** with the `vercel` preset.

## Status

| App | Repo | Custom domain | Vercel project |
|-----|------|---------------|----------------|
| AlgoRhythm | `Toma-Shops-2025/AlgoRhythm` | `myalgorhythm.online` | **algorhythm** (created when this branch merges / first Git deploy) |
| ViralSnap | `Toma-Shops-2025/ViralSnap` | `viralsnap.online` | **viralsnap** — already live on Vercel |
| MyRunner | `Toma-Shops-2025/MyRunner` | *(check repo / Capacitor config)* | **TODO** — link repo and copy env from Netlify |

## After merging the AlgoRhythm Vercel PR

1. **Environment variables** — In Netlify, export or copy every variable from the AlgoRhythm site into Vercel → **algorhythm** → Settings → Environment Variables (all targets). Minimum set: see `scripts/EGRESS_AND_KEYS.md`. Include Stripe, R2, webhooks, `PUBLIC_APP_URL=https://myalgorhythm.online`, and payment secrets.
2. **Custom domain** — In Vercel → algorhythm → Domains, add `myalgorhythm.online` (and `www` if you use it). At your DNS host, point the domain to Vercel (remove Netlify DNS / ALIAS when cutover is done).
3. **Webhooks** — Update Stripe and any other webhook URLs that still point at `*.netlify.app` to `https://myalgorhythm.online/...`.
4. **Redeploy** — Production deploy after env vars are set.
5. **Netlify** — Once the site is healthy on Vercel, you can disable or delete the Netlify site.

## MyRunner (next)

1. Ensure `vite.config.ts` uses `nitro: { preset: "vercel" }` (or `process.env.NITRO_PRESET ?? "vercel"`).
2. Add `vercel.json` like ViralSnap / AlgoRhythm.
3. In Vercel: **Add New Project** → import `Toma-Shops-2025/MyRunner` → copy env vars from Netlify → add custom domain.

## Other Netlify sites

Repeat per repo: switch Nitro preset to `vercel`, add `vercel.json`, bump `@tanstack/react-start` to **≥ 1.168.61** (Vercel blocks older Start builds for a known XSS advisory), link GitHub on Vercel, copy env, move DNS.
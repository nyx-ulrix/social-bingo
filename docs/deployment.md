# Deployment

Both apps build into one static folder:

```bash
VITE_SUPABASE_URL=https://<ref>.supabase.co VITE_SUPABASE_ANON_KEY=<anon key> npm run build:all
```

| Path | Serves | Fallback for unknown paths |
|---|---|---|
| `/` | player app (`dist/index.html`) | `dist/index.html` |
| `/dashboard/` | dashboard (`dist/dashboard/index.html`) | `dist/dashboard/index.html` |

`VITE_*` variables are read at build time and baked into the JavaScript. Changing them means rebuilding. Only the anon/publishable key belongs here; the service-role key must never be given to a `VITE_` variable or the static host.

The camera needs HTTPS on phones.

## Vercel

[`vercel.json`](../vercel.json) sets the build command (`npm run build:all`), the output folder (`dist`) and the two rewrites. Import the repo in Vercel with the root directory left at the repo root, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (or `VITE_SUPABASE_PUBLISHABLE_KEY`) under **Settings → Environment Variables**, and redeploy.

Before the merge the dashboard was a second Vercel project with its own `vercel.json`. That file is gone: one project now serves both. The old `social-bingo-dashboard` repo has been deleted, so a Vercel project still linked to it can no longer redeploy; remove it and use this one.

## Self-hosted Deployer

[`deploy/deployer.json`](../deploy/deployer.json) describes the site for Malcolm's Deployer: `type: static`, build `npm ci && npm run build:all`, output `dist`, the two SPA fallbacks, and the two public env vars. No server process, no bring-your-own keys.

## Any other static host

Upload `dist/` and configure the two fallbacks above. Examples:

**Nginx**

```nginx
location /dashboard/ { try_files $uri /dashboard/index.html; }
location /           { try_files $uri /index.html; }
```

**Netlify** (`dist/_redirects`)

```
/dashboard/*  /dashboard/index.html  200
/*            /index.html            200
```

## Hosting the dashboard elsewhere

The dashboard is built with `base: '/dashboard/'`. To serve it at the root of its own domain, change `base` in [`dashboard/vite.config.ts`](../dashboard/vite.config.ts) to `'/'`; the router and logo paths follow `import.meta.env.BASE_URL` automatically.

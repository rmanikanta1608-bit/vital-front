# VITALIS — Netlify (frontend) + Render (backend) split

This splits the single Render deployment into two pieces:
- **`backend/`** → Render (Node/Express API only, no static files)
- **`frontend/`** → Netlify (static HTML/CSS/JS only, no server)

## Why this needs more than "just move the files"

Your frontend and backend now live on different domains. Two consequences:

1. **CORS** — the backend must explicitly allow the Netlify origin, or the
   browser blocks every request. Handled in `backend/server.js` via the
   `cors` package, reading `FRONTEND_URL` from an env var.
2. **Cross-origin cookies** — your login cookie previously worked because
   frontend and backend shared an origin. Across two different domains,
   the cookie needs `SameSite=None; Secure` or the browser silently drops
   it. Handled in `backend/routes/auth.js`. This also means **cookies now
   require HTTPS everywhere, including local testing** — plain
   `http://localhost` won't receive the cookie back.

## Deploy the backend (Render)

1. Push `backend/` as its own repo (or a subfolder Render points at).
2. Render → New → Web Service → connect the repo.
   - Build command: `npm install`
   - Start command: `npm start`
3. Environment variables:
   - `JWT_SECRET` → long random string
   - `NODE_ENV` → `production`
   - `FRONTEND_URL` → your exact Netlify URL once you have it, e.g.
     `https://vitalis-frontend.netlify.app` (no trailing slash)
4. Deploy, note the resulting URL (e.g. `https://vitalis-backend-xxxx.onrender.com`).

## Deploy the frontend (Netlify)

1. Push `frontend/` as its own repo (or point Netlify at the `frontend/`
   subfolder of your existing repo — set "Base directory" to `frontend`
   in Netlify's build settings if it's the same repo).
2. Netlify reads `netlify.toml` automatically (publish dir `.`, redirect
   `/` → `/login.html`).
3. Before deploying, open `frontend/js/config.js` and confirm
   `API_BASE_URL` matches your actual Render backend URL from the step
   above.
4. Deploy. Netlify gives you a URL like `https://vitalis-frontend.netlify.app`.

## Wire them together

Once both are deployed, you'll likely need to update **both** values to
match each other exactly:
- Render's `FRONTEND_URL` env var → your real Netlify URL
- `frontend/js/config.js`'s `API_BASE_URL` → your real Render URL

Redeploy whichever side you edit last so the change takes effect.

## Testing locally with this split

Cross-origin cookies need HTTPS, so plain `localhost` testing won't show
the login cookie being set. Easiest options:
- Test against your real deployed Render backend even while running the
  frontend locally (point `config.js` at the live Render URL, open
  `frontend/login.html` via a local static server).
- Or skip local cross-origin testing entirely and verify after both are
  deployed — this is what most people do for a setup like this.

## What's identical to before

`data/hospitals.json` (24 entries), `data/symptoms.json` (your real 50),
`data/store.js`, `middleware/auth.js`'s token verification, and all the
triage matching logic in `routes/triage.js` are untouched — only the
serving/cookie/CORS layer changed.

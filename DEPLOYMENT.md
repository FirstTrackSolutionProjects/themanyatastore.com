# Manyatamart Frontend — Deployment Guide (Netlify, Vercel & AWS)

## Before Deploying
Make sure `ManyataStore-Backend` is deployed first and copy its public HTTPS URL (e.g., `https://manyatamart-backend.onrender.com`).

## Option 1: Deploy on Netlify (Recommended)

1. Push `ManyataStore-Frontend` to GitHub.
2. In Netlify → **Add new site** → **Import an existing project** → select the repo.
3. Netlify auto-detects `netlify.toml` (build command `npm run build`, publish `dist`, SPA redirect `/* -> /index.html`).
4. Go to **Site configuration → Environment variables** and add:
   - `VITE_API_ORIGIN=https://manyatamart-backend.onrender.com` *(no trailing slash)*
5. Click **Deploy site**.
6. Copy your live Netlify URL (e.g., `https://manyatamart.netlify.app`) and add it to **`CORS_ORIGINS`** on your backend host (Render/AWS).

## Option 2: Deploy on Vercel

1. Push `ManyataStore-Frontend` to GitHub and import into Vercel (`vercel.json` handles SPA routing automatically).
2. Add environment variable: `VITE_API_ORIGIN=https://manyatamart-backend.onrender.com`.
3. Deploy and add the Vercel URL to backend `CORS_ORIGINS`.

## Option 3: Deploy on AWS (S3 + CloudFront)

1. Build locally with your live API URL:
   ```bash
   VITE_API_ORIGIN=https://api.yourdomain.com npm run build
   ```
2. Upload `dist/` to an S3 bucket and attach a CloudFront distribution.
3. In CloudFront **Error pages**, map `403` and `404` responses to `/index.html` with HTTP `200` so React Router paths (`/shop`, `/admin`, `/partner/dashboard`, `/product/1`) work on refresh.

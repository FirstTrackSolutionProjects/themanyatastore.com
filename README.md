# Manyatamart (ManyataStore) — Frontend

The customer storefront and role-based web dashboard for **Manyatamart** (`themanyatastore.com`), built with **React 18**, **TypeScript**, **Vite**, and **Tailwind CSS**.

It connects directly to the **ManyataStore-Backend** Express + Sequelize (MySQL) API and supports three user experiences in one app: **Customer**, **Partner (Seller)**, and **Super Admin (Owner)**.

---

## Tech Stack

- **Framework:** React 18 + TypeScript
- **Build Tool & Dev Server:** Vite (runs on `http://localhost:3000`)
- **Routing:** React Router v6
- **Styling:** Tailwind CSS
- **Icons:** Lucide React

## Features & Routes

### Storefront (Public)
| Route | Page |
| :--- | :--- |
| `/` | Home page — hero section, trust bar, category grid, featured products, Refer & Earn CTA |
| `/shop` | Full catalog with live search (`?q=`) and category filtering (`?category=`) |
| `/product/:productId` | Product details, highlights/specs, stock status, quantity selector, live reviews |
| `/wishlist` | Saved wishlist items (persisted in `localStorage`) |
| `/cart` | Shopping cart with quantity controls (persisted in `localStorage`) |
| `/refer-earn` | Refer & Earn info page and logged-in referral tracker |
| `/learn`, `/pages/about`, `/contact`, `/privacy-policy` | Informational pages & live Contact form (`POST /api/contact`) |
| `/login`, `/register` | Auth pages (includes **Customer** and **Partner Seller** signup toggle on `/register?type=partner`) |

### Protected Role Dashboards
| Route | Allowed Roles | Purpose |
| :--- | :--- | :--- |
| `/checkout` | Any logged-in user | Real order checkout (`POST /api/orders`) using live delivery threshold & fee |
| `/dashboard` | `customer`, `partner`, `super_admin` | Customer dashboard: order history, status badges, reward points, profile editor |
| `/partner/dashboard` | `partner`, `super_admin` | Partner Seller Hub: approval status banner, own products CRUD (price, MRP, sale price, stock, unit, category, image, active toggle), own sales stats, and support ticket reporting |
| `/admin` | `super_admin` only | Owner Control Center: analytics overview, partner approvals & metrics, cross-partner product list, order status management, categories, partner tickets, contact inbox, and live Site Config |

## Folder Structure

```text
ManyataStore-Frontend/
├── .env.example              # Frontend env template (`VITE_API_ORIGIN`)
├── index.html                # HTML entry point
├── package.json              # Scripts and dependencies
├── vite.config.ts            # Vite config (dev server port 3000)
├── tailwind.config.js        # Theme colors & typography
├── public/images/            # Logo, category icons, product packshots & photos
└── src/
    ├── main.tsx              # React root + BrowserRouter
    ├── App.tsx               # App state, routing, role guards & live settings
    ├── api.ts                # Typed API client (`apiFetch`, products, categories, settings, reviews, contact)
    ├── auth.ts               # Login, register, `/auth/me`, session helpers & role redirects
    ├── config.ts             # `API_ORIGIN`, `API_BASE_URL`, `resolveAssetUrl`
    ├── types.ts              # Shared TypeScript interfaces
    ├── data/catalog.ts       # Category/product filtering & image helpers
    ├── components/shared/    # Header, Footer, ProductCard, ProductImage, ScrollToTop
    └── pages/                # Storefront pages + Customer/Partner/Admin dashboards
```

---

## Prerequisites

1. **Node.js v18 or higher** (`node -v`) and **npm v9+** (`npm -v`)
2. **ManyataStore-Backend** running locally on `http://localhost:5000` with MySQL active and seeded (follow the backend `README.md` first).

---

## Step-by-Step Local Setup

### 1. Configure Environment Variable (Optional for Local Dev)

By default, the frontend connects to `http://localhost:5000`. To customize it (or for production), copy `.env.example` to `.env`:

- **Windows PowerShell:** `Copy-Item .env.example .env`
- **macOS / Linux:** `cp .env.example .env`

```env
VITE_API_ORIGIN=http://localhost:5000
```

> **Note:** Restart `npm run dev` whenever you edit `.env` — Vite reads `VITE_*` variables on startup.

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Dev Server

```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

### 4. Verify Frontend ↔ Backend Connection

1. Open DevTools (**F12**) → **Network** tab and refresh `http://localhost:3000`.
2. Confirm **`200 OK`** responses for:
   - `GET http://localhost:5000/api/products`
   - `GET http://localhost:5000/categories`
   - `GET http://localhost:5000/api/settings`
3. Test logging in at **http://localhost:3000/login** with your seeded accounts (see `ManyataStore-Backend/.env`):
   - **Owner (`super_admin`)** → redirects to `/admin`
   - **Partner (`partner`)** → redirects to `/partner/dashboard`
   - **Customer (`customer`)** → redirects to `/dashboard`

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server on `http://localhost:3000` |
| `npm run build` | Build optimized production bundle into `dist/` |
| `npm run preview` | Preview the production `dist/` build locally |
| `npm run lint` | Run ESLint across the project |

---

## Updating After `git pull` (Including Database Sync)

If both frontend and backend were updated:

1. **In `ManyataStore-Backend`:**
   ```bash
   npm install
   npm run db:sync -- --alter
   npm run db:seed
   npm run dev
   ```
2. **In `ManyataStore-Frontend`:**
   ```bash
   npm install
   npm run dev
   ```

---

## Production Build & Deployment

1. Set `VITE_API_ORIGIN` to your live backend HTTPS URL (e.g. `https://api.themanyatastore.com`) in your hosting provider's build environment (Vercel / Netlify / Cloudflare Pages / Nginx).
2. Run:
   ```bash
   npm run build
   ```
3. Configure SPA fallback rewrites on your static host so direct refreshes on routes like `/shop`, `/admin`, `/partner/dashboard`, and `/product/1` serve `index.html`.
4. Ensure your backend's `CORS_ORIGINS` includes your deployed frontend domain.

---

## Troubleshooting

### 1. `"Could not reach the Manyatamart server"` banner at the top
- The backend is not running or is on a different port.
- Verify **http://localhost:5000/api/health** opens in your browser and returns `"status": "ok"`.
- Confirm `VITE_API_ORIGIN` in `.env` matches your backend URL (no trailing slash) and restart `npm run dev`.

### 2. CORS error in browser console
- Ensure the backend `.env` `CORS_ORIGINS` includes `http://localhost:3000` (or the exact origin shown in your browser's address bar). Restart the backend after editing.

### 3. Empty catalog / `"No products found"`
- The database may not be seeded yet. In `ManyataStore-Backend`, run:
  ```bash
  npm run db:sync -- --alter
  npm run db:seed
  ```
- Refresh `http://localhost:3000`.

### 4. Product or category images not loading
- Product/category packshots live in `ManyataStore-Frontend/public/images/` and are referenced as `/images/...`.
- If a newly added partner product uses an external image URL, make sure the URL is publicly accessible over HTTPS.

### 5. Logged-in user gets redirected back to `/login` or sees wrong dashboard
- Your session token may be expired or issued with a different `JWT_SECRET`.
- Click **Logout**, or open DevTools (**F12**) → **Application** → **Local Storage** → delete `token` and `user`, then log in again.

### 6. Port `3000` already in use
- Another Vite dev server is running. Stop it, or Vite will automatically start on the next free port (e.g. `3001`). If it uses another port, make sure that port is allowed in the backend's `CORS_ORIGINS`.

### 7. Changes to `.env` are not taking effect
- Vite injects `VITE_*` variables at startup/build time. Stop (`Ctrl+C`) and re-run `npm run dev` (or `npm run build`).

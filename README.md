# ManyataStore (themanyatastore.com)

Grocery e-commerce storefront built with React, TypeScript, Vite, React Router and Tailwind CSS.
It works in two modes: with the backend API (`VITE_API_ORIGIN`) or, if the API is unreachable,
with the built-in catalog in `src/data/catalog.ts`.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

Optional: create `.env` with `VITE_API_ORIGIN=http://localhost:5000` to point at the backend.

## Project map

- `src/data/catalog.ts`: categories, sample products and the store filters (ready-to-eat and fruit categories are hidden; `HIDE_NON_GROCERY_CATEGORIES` hides footwear, garments, sports, mobile accessories and flowers).
- `src/api.ts`: loads products and categories, resolves backend image paths, and falls back to the built-in catalog.
- `src/auth.ts`: register / login calls to `/auth/register` and `/auth/login`, plus session helpers.
- `src/pages/`: Home, Shop, Product, Cart, Checkout, Login, Register, Refer & Earn, Learn, About, Contact, Privacy.
- `src/components/shared/`: Header, Footer, ProductImage (falls back to category image, then a text tile).

## Images

- `public/images/categories/`: category icons.
- `public/images/photos/`: lifestyle photos used for categories, the hero and products.

To use real product packshots, put files in `public/images/products/` and set `imageUrl` on the product in `src/data/catalog.ts`.
Products without an image automatically show their category image.

## Changes in this version

- Brand renamed to ManyataStore (header, footer, titles, meta).
- Ready-to-eat categories removed from the storefront.
- Category section shows images.
- Product images fixed: backend relative paths are resolved, and missing images fall back to category images.
- New Login and Register pages.
- New Refer & Earn page (with referral data from the backend) and Learn page (guides and FAQs).
- Blinkit / BigBasket-style footer with category links and support links.
- Missing `.ms-*` home-page styles added to `index.css`.

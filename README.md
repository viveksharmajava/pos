# PlayPro Web POS

Retail point-of-sale frontend for PlayPro. Reuses Catalog, Party, Order, Facility, and Pricing services.

## Run

```bash
cd pos
npm install
npm run dev
```

Open http://localhost:3001 — sign in with a Party staff user (`POST /party/auth/login`).

Requires catalog (8085), party (8082), orders (8083), facility (8084), pricing (8081).

## Features

- Lightweight product search via `GET /catalog/pos/search`
- Cart with qty / price / line & cart discounts
- Customer search + registration via existing Party APIs
- Walk-in customers
- Cash / Card / UPI tender UI → creates order via `POST /orders`
- Hold / resume carts (local)
- Inventory ATP warnings
- Sales history
- Keyboard shortcuts (F1–F9, Delete, Esc)

## Docs

See [INTEGRATION.md](./INTEGRATION.md) for API mapping and known backend gaps.

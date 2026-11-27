# POS API integration map

| POS capability | Backend | Notes |
|---|---|---|
| Cashier login | `POST /party/auth/login` | Reuses Party auth; `X-User` header thereafter |
| Product search | `GET /catalog/pos/search?q=&limit=` | **New** lightweight Catalog endpoint |
| Customer search | `POST /party/persons/find` | Existing Party find |
| Customer register | `POST /party/auth/register` | Existing `RegisterRequest` DTO |
| Inventory ATP | `POST /facility/inventory/summaries` | Existing Facility API |
| Create sale | `POST /orders` | Existing `CreateOrderRequest` |
| Sales history | `POST /orders/find` | Existing Order find |
| Invoice PDF | `GET /orders/{id}/invoice.pdf` | Available; print UI not fully wired |
| Store payment methods | `GET /catalog/storefront/payment-methods` | Optional enrichment |

## New Catalog contract

`GET /catalog/pos/search?q={query}&limit={n}`

Response:

```json
{
  "data": [
    {
      "productId": "PROD-001",
      "productName": "Product Name",
      "sku": "SKU-001",
      "mrp": 150.0,
      "listPrice": 120.0,
      "currencyUomId": "INR"
    }
  ],
  "limit": 20,
  "query": "bat"
}
```

Search matches product id, product name, internal name, and SKU/good-identification value (barcode treated as SKU until a dedicated barcode type exists).

## Known gaps (not silently mocked)

1. **Order payment preferences / tender recording** — `CreateOrderRequest` has no payment-method / cash-tender fields. POS collects tender in the UI and creates the sales order; persist tender via a future Order payment-preference API.
2. **Register open/close cash drawer** — no backend register session API; shift flag is local-only.
3. **Thermal receipt templates / email share** — invoice PDF endpoint exists; dedicated 58/80mm print templates not implemented.
4. **Returns / exchange / refund workflow** — needs Order return APIs beyond cancel.
5. **Barcode GoodIdentification type** — scans use SKU id value today.
6. **Permission-gated price override / discount approval** — UI allows edits; enforce with roles when authz rules are defined.
7. **Split payments persistence** — UI supports method selection; multi-tender persistence awaits Order tender API.

## Environment

| Variable | Default |
|---|---|
| `CATALOG_PROXY_TARGET` | `http://localhost:8085` |
| `PARTY_PROXY_TARGET` | `http://localhost:8082` |
| `ORDERS_PROXY_TARGET` | `http://localhost:8083` |
| `FACILITY_PROXY_TARGET` | `http://localhost:8084` |
| `PRICING_PROXY_TARGET` | `http://localhost:8081` |
| `NEXT_PUBLIC_PRODUCT_STORE_ID` | `OFBIZ_STORE` |
| `NEXT_PUBLIC_POS_TERMINAL_ID` | `REG-1` |

import { http } from './http';
import type { PosProductHit } from '@/types/pos';

interface SearchResponse {
  data: Array<{
    productId: string;
    productName: string;
    sku?: string | null;
    mrp?: number | null;
    listPrice?: number | null;
    currencyUomId?: string | null;
  }>;
  limit?: number;
  query?: string;
}

export async function searchPosProducts(
  q: string,
  authHeader: string,
  limit = 20,
  signal?: AbortSignal,
): Promise<PosProductHit[]> {
  const params = new URLSearchParams({ q, limit: String(limit) });
  // Same-origin BFF → CATALOG_API_BASE / CATALOG_PROXY_TARGET (ecart-style env mapping)
  const res = await http<SearchResponse>(`/api/catalog/pos/search?${params}`, {
    authHeader,
    signal,
  });
  return (res.data || []).map((row) => ({
    productId: row.productId,
    productName: row.productName,
    sku: row.sku,
    mrp: row.mrp != null ? Number(row.mrp) : null,
    listPrice: row.listPrice != null ? Number(row.listPrice) : null,
    currencyUomId: row.currencyUomId,
  }));
}

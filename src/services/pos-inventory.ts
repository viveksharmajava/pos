import { http } from './http';
import { STORE_CONFIG } from '@/constants';

export interface InventorySummary {
  productId: string;
  availableToPromise?: number;
  quantityOnHand?: number;
}

export async function fetchInventorySummaries(
  productIds: string[],
  authHeader: string,
  productStoreId = STORE_CONFIG.productStoreId,
): Promise<Map<string, InventorySummary>> {
  if (productIds.length === 0) return new Map();
  const rows = await http<InventorySummary[]>('/api/facility/inventory/summaries', {
    method: 'POST',
    authHeader,
    body: { productStoreId, productIds },
  });
  const map = new Map<string, InventorySummary>();
  for (const row of rows || []) {
    if (row.productId) map.set(row.productId, row);
  }
  return map;
}

import { http } from './http';
import { STORE_CONFIG } from '@/constants';
import type { PosCartLine, PosCustomer, PosPaymentLine } from '@/types/pos';

export interface CreateSaleResult {
  orderId: string;
  statusId?: string;
  grandTotal?: number;
}

export async function createPosSale(input: {
  authHeader: string;
  lines: PosCartLine[];
  customer: PosCustomer | null;
  payments: PosPaymentLine[];
  currency?: string;
  note?: string;
}): Promise<CreateSaleResult> {
  const partyId = input.customer?.partyId || `POS-WALKIN`;
  const payload = {
    partyId,
    productStoreId: STORE_CONFIG.productStoreId,
    currencyUom: input.currency || STORE_CONFIG.defaultCurrency,
    orderName: input.note || `POS sale — ${STORE_CONFIG.terminalId}`,
    orderTypeId: 'SALES_ORDER',
    statusId: 'ORDER_COMPLETED',
    // POS does not validate/deduct Facility inventory at sale time.
    skipInventory: true,
    customerEmail: input.customer?.email,
    items: input.lines.map((line) => ({
      productId: line.productId,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      itemDescription: line.productName,
    })),
    // Payments are recorded client-side for now; order service has no tender DTO.
    // See INTEGRATION.md — payment preference API gap.
  };

  return http<CreateSaleResult>('/api/orders', {
    method: 'POST',
    authHeader: input.authHeader,
    body: payload,
  });
}

export async function findRecentSales(authHeader: string, size = 20) {
  return http<{ content?: Array<Record<string, unknown>> }>('/api/orders/find', {
    method: 'POST',
    authHeader,
    body: {
      productStoreId: STORE_CONFIG.productStoreId,
      page: 0,
      size,
      sortField: 'orderDate',
      sortDirection: 'DESC',
    },
  });
}

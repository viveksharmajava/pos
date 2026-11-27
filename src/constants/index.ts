export const STORE_CONFIG = {
  productStoreId: process.env.NEXT_PUBLIC_PRODUCT_STORE_ID ?? 'OFBIZ_STORE',
  storeName: process.env.NEXT_PUBLIC_STORE_NAME ?? 'PlayPro POS',
  defaultCurrency: process.env.NEXT_PUBLIC_DEFAULT_CURRENCY ?? 'INR',
  terminalId: process.env.NEXT_PUBLIC_POS_TERMINAL_ID ?? 'REG-1',
};

export const SESSION_KEY = 'playpro-pos-session';
export const HELD_SALES_KEY = 'playpro-pos-held-sales';

/** Shared inventory product shape (mirrored in web `lib/types.ts`). */
export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export interface InventoryProduct {
  barcode: string;
  name: string;
  sku: string;
  stock: number;
  price: number;
  category: string;
  image: string;
}

export interface ScanPayload {
  sessionId: string;
  barcode: string;
  scannedAt: string;
  deviceId?: string;
}

export type ClientRole = "desktop" | "scanner";

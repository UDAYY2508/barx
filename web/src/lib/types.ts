export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export interface InventoryProduct {
  barcode: string;
  name: string;
  sku: string;
  stock: number;
  price: number;
  category: string;
  image: string;
  stockStatus?: StockStatus;
}

export interface ScanHistoryItem {
  id: string;
  barcode: string;
  timestamp: string;
  source: "remote" | "local";
  productName?: string;
}

export interface DeviceSummary {
  sessionId: string;
  desktops: number;
  scanners: number;
  total: number;
}

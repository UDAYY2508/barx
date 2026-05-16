import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { InventoryProduct, StockStatus } from "./types.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

let cache: InventoryProduct[] | null = null;

function loadInventory(): InventoryProduct[] {
  if (cache) return cache;
  const raw = readFileSync(join(__dirname, "../data/inventory.json"), "utf-8");
  cache = JSON.parse(raw) as InventoryProduct[];
  return cache;
}

export function getProductByBarcode(barcode: string): InventoryProduct | undefined {
  const normalized = barcode.trim();
  return loadInventory().find((p) => p.barcode === normalized);
}

export function listProducts(): InventoryProduct[] {
  return [...loadInventory()];
}

export function stockStatus(stock: number): StockStatus {
  if (stock <= 0) return "out_of_stock";
  if (stock < 10) return "low_stock";
  return "in_stock";
}

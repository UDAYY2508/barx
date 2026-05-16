import type { InventoryProduct } from "./types";
import { getApiBaseUrl } from "./env";

export async function fetchProductByBarcode(
  barcode: string
): Promise<{ product: InventoryProduct } | { error: string; notFound?: boolean }> {
  const base = getApiBaseUrl();
  const url = `${base}/api/inventory/${encodeURIComponent(barcode.trim())}`;
  const res = await fetch(url, { cache: "no-store" });
  if (res.status === 404) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    return { error: body.error ?? "not_found", notFound: true };
  }
  if (!res.ok) {
    return { error: `http_${res.status}` };
  }
  return (await res.json()) as { product: InventoryProduct };
}

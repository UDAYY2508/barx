import { create } from "zustand";
import type { DeviceSummary, InventoryProduct, ScanHistoryItem } from "@/lib/types";

export type ConnectionState = "disconnected" | "connecting" | "connected" | "reconnecting" | "error";

interface AppState {
  theme: "dark" | "light";
  setTheme: (t: "dark" | "light") => void;
  toggleTheme: () => void;

  sessionId: string;
  setSessionId: (id: string) => void;

  connection: ConnectionState;
  setConnection: (c: ConnectionState) => void;
  connectionError: string | null;
  setConnectionError: (e: string | null) => void;

  devices: DeviceSummary | null;
  setDevices: (d: DeviceSummary | null) => void;

  barcodeInput: string;
  setBarcodeInput: (v: string) => void;

  product: InventoryProduct | null;
  productLoading: boolean;
  setProduct: (p: InventoryProduct | null) => void;
  setProductLoading: (v: boolean) => void;

  scanFlash: boolean;
  triggerScanFlash: () => void;

  history: ScanHistoryItem[];
  pushHistory: (item: Omit<ScanHistoryItem, "id">) => void;

  lastDedupeKey: string;
  lastDedupeAt: number;
  shouldAcceptBarcode: (barcode: string, windowMs?: number) => boolean;
}

function newId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export const useAppStore = create<AppState>((set, get) => ({
  theme: "dark",
  setTheme: (theme) => {
    set({ theme });
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("light", theme === "light");
      document.documentElement.classList.toggle("dark", theme === "dark");
    }
  },
  toggleTheme: () => {
    const next = get().theme === "dark" ? "light" : "dark";
    get().setTheme(next);
  },

  sessionId: "",
  setSessionId: (sessionId) => set({ sessionId }),

  connection: "disconnected",
  setConnection: (connection) => set({ connection }),
  connectionError: null,
  setConnectionError: (connectionError) => set({ connectionError }),

  devices: null,
  setDevices: (devices) => set({ devices }),

  barcodeInput: "",
  setBarcodeInput: (barcodeInput) => set({ barcodeInput }),

  product: null,
  productLoading: false,
  setProduct: (product) => set({ product }),
  setProductLoading: (productLoading) => set({ productLoading }),

  scanFlash: false,
  triggerScanFlash: () => {
    set({ scanFlash: true });
    setTimeout(() => set({ scanFlash: false }), 420);
  },

  history: [],
  pushHistory: (item) =>
    set((s) => {
      const row: ScanHistoryItem = { ...item, id: newId() };
      const next = [row, ...s.history].slice(0, 80);
      return { history: next };
    }),

  lastDedupeKey: "",
  lastDedupeAt: 0,
  shouldAcceptBarcode: (barcode, windowMs = 2200) => {
    const now = Date.now();
    const { lastDedupeKey, lastDedupeAt } = get();
    if (barcode === lastDedupeKey && now - lastDedupeAt < windowMs) return false;
    set({ lastDedupeKey: barcode, lastDedupeAt: now });
    return true;
  },
}));

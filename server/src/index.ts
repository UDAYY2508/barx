import "dotenv/config";
import cors from "cors";
import express from "express";
import { createServer } from "node:http";
import { networkInterfaces } from "node:os";
import { Server as IOServer } from "socket.io";
import { getProductByBarcode, listProducts, stockStatus } from "./inventory.js";
import { registerSocketHandlers } from "./socket.js";

const PORT = Number(process.env.SERVER_PORT ?? 3001);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "http://localhost:3000";

function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return true;
  if (origin === CLIENT_ORIGIN) return true;
  try {
    const u = new URL(origin);
    if (u.hostname === "localhost" || u.hostname === "127.0.0.1") return true;
    if (u.hostname.startsWith("192.168.")) return true;
    if (u.hostname.startsWith("10.")) return true;
    if (/^172\.(1[6-9]|2\d|3[01])\./.test(u.hostname)) return true;
    return false;
  } catch {
    return false;
  }
}

const app = express();
app.use(
  cors({
    origin: (origin, cb) => cb(null, isAllowedOrigin(origin)),
    credentials: true,
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "inventory-scanner-api" });
});

app.get("/api/inventory", (_req, res) => {
  res.json({ products: listProducts() });
});

app.get("/api/inventory/:barcode", (req, res) => {
  const product = getProductByBarcode(req.params.barcode);
  if (!product) {
    res.status(404).json({ error: "not_found", barcode: req.params.barcode });
    return;
  }
  res.json({
    product: {
      ...product,
      stockStatus: stockStatus(product.stock),
    },
  });
});

const httpServer = createServer(app);
const io = new IOServer(httpServer, {
  cors: {
    origin: (origin, cb) => cb(null, isAllowedOrigin(origin)),
    methods: ["GET", "POST"],
  },
});

registerSocketHandlers(io);

httpServer.listen(PORT, "0.0.0.0", () => {
  const addrs = lanIPv4();
  // eslint-disable-next-line no-console
  console.log(`[server] API + Socket.IO on http://0.0.0.0:${PORT}`);
  // eslint-disable-next-line no-console
  console.log(`[server] CORS client: ${CLIENT_ORIGIN}`);
  if (addrs.length) {
    // eslint-disable-next-line no-console
    console.log(`[server] LAN: ${addrs.map((a) => `http://${a}:${PORT}`).join(", ")}`);
  }
});

function lanIPv4(): string[] {
  const nets = networkInterfaces();
  const out: string[] = [];
  for (const list of Object.values(nets)) {
    if (!list) continue;
    for (const n of list) {
      if (n.family === "IPv4" && !n.internal) out.push(n.address);
    }
  }
  return out;
}

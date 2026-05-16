import type { Server as IOServer, Socket } from "socket.io";
import type { ClientRole, ScanPayload } from "./types.js";

/** sessionId -> Set of socket ids */
const sessionRooms = new Map<string, Set<string>>();
/** socketId -> metadata */
const socketMeta = new Map<
  string,
  { sessionId: string; role: ClientRole; deviceId?: string }
>();

function roomName(sessionId: string): string {
  return `session:${sessionId}`;
}

function ensureSession(sessionId: string): void {
  if (!sessionRooms.has(sessionId)) sessionRooms.set(sessionId, new Set());
}

export function registerSocketHandlers(io: IOServer): void {
  io.on("connection", (socket: Socket) => {
    socket.emit("server:hello", { message: "connected", socketId: socket.id });

    socket.on(
      "desktop:join",
      (payload: { sessionId: string; deviceId?: string }, ack?: (e: unknown) => void) => {
        try {
          const sessionId = String(payload?.sessionId ?? "").trim().toUpperCase();
          if (!sessionId) throw new Error("sessionId required");
          const prev = socketMeta.get(socket.id);
          if (prev && prev.sessionId !== sessionId) {
            socket.leave(roomName(prev.sessionId));
            sessionRooms.get(prev.sessionId)?.delete(socket.id);
            io.to(roomName(prev.sessionId)).emit("session:devices", buildDeviceSummary(io, prev.sessionId));
          }
          ensureSession(sessionId);
          socket.join(roomName(sessionId));
          sessionRooms.get(sessionId)!.add(socket.id);
          socketMeta.set(socket.id, { sessionId, role: "desktop", deviceId: payload?.deviceId });
          io.to(roomName(sessionId)).emit("session:devices", buildDeviceSummary(io, sessionId));
          ack?.({ ok: true });
        } catch (e) {
          ack?.({ ok: false, error: String(e) });
        }
      }
    );

    socket.on(
      "scanner:join",
      (payload: { sessionId: string; deviceId?: string }, ack?: (e: unknown) => void) => {
        try {
          const sessionId = String(payload?.sessionId ?? "").trim().toUpperCase();
          if (!sessionId) throw new Error("sessionId required");
          const prev = socketMeta.get(socket.id);
          if (prev && prev.sessionId !== sessionId) {
            socket.leave(roomName(prev.sessionId));
            sessionRooms.get(prev.sessionId)?.delete(socket.id);
            io.to(roomName(prev.sessionId)).emit("session:devices", buildDeviceSummary(io, prev.sessionId));
          }
          ensureSession(sessionId);
          socket.join(roomName(sessionId));
          sessionRooms.get(sessionId)!.add(socket.id);
          socketMeta.set(socket.id, { sessionId, role: "scanner", deviceId: payload?.deviceId });
          io.to(roomName(sessionId)).emit("session:devices", buildDeviceSummary(io, sessionId));
          socket.emit("scanner:joined", { sessionId });
          ack?.({ ok: true });
        } catch (e) {
          ack?.({ ok: false, error: String(e) });
        }
      }
    );

    socket.on("barcode:scan", (payload: ScanPayload) => {
      const barcode = String(payload?.barcode ?? "").trim();
      const incoming = String(payload?.sessionId ?? "").trim().toUpperCase();
      if (!barcode) return;
      const meta = socketMeta.get(socket.id);
      if (!meta || meta.role !== "scanner") return;
      if (incoming && incoming !== meta.sessionId) return;
      const sessionId = meta.sessionId;
      const envelope = {
        barcode,
        scannedAt: payload.scannedAt || new Date().toISOString(),
        deviceId: payload.deviceId,
        fromSocketId: socket.id,
      };
      socket.to(roomName(sessionId)).emit("barcode:received", envelope);
      socket.emit("barcode:ack", { ok: true, barcode });
    });

    socket.on("disconnect", () => {
      const meta = socketMeta.get(socket.id);
      if (meta) {
        const { sessionId } = meta;
        sessionRooms.get(sessionId)?.delete(socket.id);
        socketMeta.delete(socket.id);
        io.to(roomName(sessionId)).emit("session:devices", buildDeviceSummary(io, sessionId));
      }
    });
  });
}

function buildDeviceSummary(io: IOServer, sessionId: string): {
  sessionId: string;
  desktops: number;
  scanners: number;
  total: number;
} {
  const room = io.sockets.adapter.rooms.get(roomName(sessionId));
  let desktops = 0;
  let scanners = 0;
  if (room) {
    for (const sid of room) {
      const m = socketMeta.get(sid);
      if (!m) continue;
      if (m.role === "desktop") desktops += 1;
      if (m.role === "scanner") scanners += 1;
    }
  }
  return { sessionId, desktops, scanners, total: desktops + scanners };
}

"use client";

import { useCallback, useEffect } from "react";
import { toast } from "sonner";
import { getSocket } from "@/lib/socket";
import { useAppStore } from "@/store/useAppStore";

/**
 * Desktop-side Socket.IO wiring: join session room and forward remote scans into the store.
 */
export function useDashboardSocket(sessionId: string) {
  const setConnection = useAppStore((s) => s.setConnection);
  const setConnectionError = useAppStore((s) => s.setConnectionError);
  const setDevices = useAppStore((s) => s.setDevices);
  const setBarcodeInput = useAppStore((s) => s.setBarcodeInput);

  useEffect(() => {
    if (!sessionId) return;
    const socket = getSocket();

    const onConnect = () => {
      setConnection("connected");
      setConnectionError(null);
      socket.emit("desktop:join", { sessionId }, (ack: unknown) => {
        const a = ack as { ok?: boolean; error?: string };
        if (a && "ok" in a && a.ok === false) {
          setConnectionError(a.error ?? "join_failed");
          toast.error("Could not join session room");
        }
      });
    };

    const onDisconnect = (reason: string) => {
      setConnection("disconnected");
      if (reason === "io server disconnect") {
        setConnectionError("Server closed the connection");
      }
    };

    const onReconnecting = () => {
      setConnection("reconnecting");
    };

    const onReconnect = () => {
      setConnection("connecting");
    };

    const onConnectError = (err: Error) => {
      setConnection("error");
      setConnectionError(err.message);
      toast.error("Socket connection error — check API URL / firewall");
    };

    const onDevices = (payload: {
      sessionId: string;
      desktops: number;
      scanners: number;
      total: number;
    }) => {
      setDevices(payload);
    };

    const onBarcode = (payload: { barcode: string; scannedAt?: string }) => {
      const code = String(payload.barcode ?? "").trim();
      if (!code) return;
      setBarcodeInput(code);
      window.dispatchEvent(new CustomEvent("inventory:remote-scan", { detail: { barcode: code } }));
    };

    setConnection("connecting");
    socket.off("connect", onConnect);
    socket.off("disconnect", onDisconnect);
    socket.off("connect_error", onConnectError);
    socket.off("session:devices", onDevices);
    socket.off("barcode:received", onBarcode);

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.io.on("reconnect_attempt", onReconnecting);
    socket.io.on("reconnect", onReconnect);
    socket.on("connect_error", onConnectError);
    socket.on("session:devices", onDevices);
    socket.on("barcode:received", onBarcode);

    if (!socket.connected) {
      socket.connect();
    } else {
      onConnect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.io.off("reconnect_attempt", onReconnecting);
      socket.io.off("reconnect", onReconnect);
      socket.off("connect_error", onConnectError);
      socket.off("session:devices", onDevices);
      socket.off("barcode:received", onBarcode);
      socket.disconnect();
    };
  }, [sessionId, setBarcodeInput, setConnection, setConnectionError, setDevices]);

  const reconnect = useCallback(() => {
    const socket = getSocket();
    setConnection("connecting");
    setConnectionError(null);
    socket.connect();
  }, [setConnection, setConnectionError]);

  return { reconnect };
}

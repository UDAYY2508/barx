"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Html5Qrcode } from "html5-qrcode";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { getSocket } from "@/lib/socket";
import { cn } from "@/lib/cn";
import { playScanSuccessSound } from "@/lib/audio";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { MagneticPress } from "@/components/ui/MagneticPress";

const SCANNER_ID = "mobile-scanner-viewport";

export function MobileScanner() {
  const params = useSearchParams();
  const urlSession = params.get("session")?.trim() ?? "";

  const [sessionInput, setSessionInput] = useState(urlSession);
  const [joined, setJoined] = useState(false);
  const [connection, setLocalConnection] = useState<"idle" | "connecting" | "live" | "error">("idle");
  const [lastCode, setLastCode] = useState<string | null>(null);
  const [burst, setBurst] = useState(false);
  const lastEmitRef = useRef<{ code: string; at: number } | null>(null);
  const html5Ref = useRef<Html5Qrcode | null>(null);
  const runningRef = useRef(false);

  const sessionId = useMemo(() => sessionInput.trim().toUpperCase(), [sessionInput]);

  const emitScan = useCallback(
    (barcode: string) => {
      const now = Date.now();
      const prev = lastEmitRef.current;
      if (prev && prev.code === barcode && now - prev.at < 2200) {
        toast.message("Duplicate ignored");
        return;
      }
      lastEmitRef.current = { code: barcode, at: now };

      const socket = getSocket();
      socket.emit("barcode:scan", {
        sessionId,
        barcode,
        scannedAt: new Date().toISOString(),
        deviceId: "mobile",
      });
      setLastCode(barcode);
      setBurst(true);
      window.setTimeout(() => setBurst(false), 650);
      void playScanSuccessSound();
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate([28, 36, 52]);
      }
      toast.success("Sent to desk");
    },
    [sessionId]
  );

  const joinSession = useCallback(() => {
    if (!sessionId) {
      toast.error("Enter a session code");
      return;
    }
    const socket = getSocket();
    setLocalConnection("connecting");

    const onConnect = () => {
      socket.emit("scanner:join", { sessionId, deviceId: "mobile" }, (ack: unknown) => {
        const a = ack as { ok?: boolean; error?: string };
        if (a && "ok" in a && a.ok === false) {
          setLocalConnection("error");
          toast.error(a.error ?? "Join failed");
          return;
        }
        setJoined(true);
        setLocalConnection("live");
        toast.success("Session live");
      });
    };

    const onConnectError = (err: Error) => {
      setLocalConnection("error");
      toast.error(err.message);
    };

    socket.off("connect", onConnect);
    socket.off("connect_error", onConnectError);
    socket.on("connect", onConnect);
    socket.on("connect_error", onConnectError);

    if (!socket.connected) socket.connect();
    else onConnect();
  }, [sessionId]);

  useEffect(() => {
    if (urlSession) setSessionInput(urlSession);
  }, [urlSession]);

  useEffect(() => {
    if (!joined || runningRef.current) return;
    let cancelled = false;
    const regionId = SCANNER_ID;

    const start = async () => {
      try {
        const cam = new Html5Qrcode(regionId, { verbose: false });
        html5Ref.current = cam;
        await cam.start(
          { facingMode: "environment" },
          {
            fps: 12,
            qrbox: { width: 280, height: 280 },
            aspectRatio: 1,
          },
          (decoded) => {
            const text = String(decoded).trim();
            if (!text || cancelled) return;
            emitScan(text);
          },
          () => undefined
        );
        runningRef.current = true;
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Camera failed to start");
      }
    };

    void start();

    return () => {
      cancelled = true;
      runningRef.current = false;
      const cam = html5Ref.current;
      html5Ref.current = null;
      if (cam) {
        cam
          .stop()
          .then(() => cam.clear())
          .catch(() => undefined);
      }
      getSocket().disconnect();
    };
  }, [joined, emitScan]);

  return (
    <div className="relative flex min-h-dvh flex-col bg-canvas text-fg">
      <div
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          background:
            "radial-gradient(900px 520px at 50% -10%, hsl(var(--iris) / 0.22), transparent 55%), radial-gradient(700px 420px at 100% 30%, hsl(var(--mint) / 0.12), transparent 50%), radial-gradient(600px 400px at 0% 80%, hsl(var(--accent) / 0.1), transparent 50%)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[length:48px_48px] bg-grid-soft-light opacity-[0.35] dark:bg-grid-soft dark:opacity-[0.2]" />

      <header className="relative z-10 flex items-center justify-between px-4 py-5 md:px-6">
        <div>
          <p className="font-tight text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-subtle">
            Handheld
          </p>
          <h1 className="mt-1 font-display text-xl tracking-tight text-fg">Capture</h1>
        </div>
        <motion.span
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: "spring", stiffness: 380, damping: 28 }}
          className="inline-block"
        >
          <Link
            href="/"
            className="inline-flex rounded-full border border-border bg-elevated/90 px-4 py-2 font-tight text-[12px] font-semibold text-fg-muted shadow-lift-sm backdrop-blur-md transition-colors hover:text-fg"
          >
            Desk
          </Link>
        </motion.span>
      </header>

      <div className="relative z-10 flex flex-1 flex-col gap-6 px-4 pb-10 md:px-6">
        {!joined ? (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <SurfaceCard padding="md">
              <p className="font-tight text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
                Session
              </p>
              <h2 className="mt-2 font-display text-lg text-fg">Join bridge</h2>
              <label className="mt-4 block font-tight text-[12px] font-medium text-fg-muted">
                Code from desktop
              </label>
              <input
                value={sessionInput}
                onChange={(e) => setSessionInput(e.target.value)}
                placeholder="············"
                className="mt-2 w-full rounded-xl border border-border-strong bg-elevated-2 px-4 py-3.5 font-mono text-sm tracking-[0.2em] text-fg outline-none focus:border-accent/40 focus:shadow-[0_0_0_3px_hsl(var(--accent)/0.12)]"
              />
              <MagneticPress
                onClick={() => joinSession()}
                disabled={connection === "connecting"}
                className="mt-5 w-full rounded-xl bg-gradient-to-r from-[hsl(258,92%,58%)] to-[hsl(168,72%,40%)] py-3.5 font-tight text-[14px] font-semibold text-white shadow-glow disabled:opacity-50"
              >
                {connection === "connecting" ? "Connecting…" : "Open camera"}
              </MagneticPress>
              {connection === "error" ? (
                <p className="mt-3 text-center font-general text-[13px] leading-relaxed text-rose-400">
                  Set NEXT_PUBLIC_SOCKET_URL to your computer&apos;s LAN IP (see README).
                </p>
              ) : null}
            </SurfaceCard>
          </motion.div>
        ) : (
          <div className="flex flex-1 flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <span className="truncate font-mono text-[13px] font-medium tracking-[0.12em] text-fg-muted">
                {sessionId}
              </span>
              <motion.span
                layout
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-tight text-[11px] font-semibold uppercase tracking-[0.12em]",
                  connection === "live"
                    ? "border-mint/35 bg-mint/10 text-mint shadow-[inset_0_1px_0_0_hsl(var(--mint)/0.15)]"
                    : "border-amber-500/25 bg-amber-500/10 text-amber-200"
                )}
              >
                <span className="relative flex h-2 w-2">
                  {connection === "live" ? (
                    <>
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-35" />
                      <span className="relative h-2 w-2 rounded-full bg-mint shadow-[0_0_12px_hsl(var(--mint)/0.85)]" />
                    </>
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                  )}
                </span>
                {connection === "live" ? "Live" : connection}
              </motion.span>
            </div>

            <div className="relative mx-auto w-full max-w-md flex-1">
              <motion.div
                className="relative overflow-hidden rounded-[1.75rem] border border-border-strong bg-elevated shadow-lift"
                animate={
                  burst
                    ? {
                        boxShadow: [
                          "0 0 0 0 hsl(var(--mint) / 0)",
                          "0 0 0 1px hsl(var(--mint) / 0.35), 0 28px 80px -24px hsl(var(--mint) / 0.35)",
                          "0 16px 40px -28px rgba(0,0,0,0.55)",
                        ],
                      }
                    : {}
                }
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <div id={SCANNER_ID} className="aspect-square w-full bg-black" />

                <div className="pointer-events-none absolute inset-0">
                  <div className="absolute inset-10 rounded-2xl">
                    <div className="relative h-full w-full">
                      <Corner accent="tl" />
                      <Corner accent="tr" />
                      <Corner accent="bl" />
                      <Corner accent="br" />
                    </div>
                  </div>

                  <div className="absolute inset-10 overflow-hidden rounded-2xl border border-mint/20 shadow-[inset_0_0_40px_hsl(var(--mint)/0.06)]">
                    <motion.div
                      className="absolute inset-x-8 top-[10%] h-px bg-gradient-to-r from-transparent via-mint to-transparent opacity-90 shadow-[0_0_24px_hsl(var(--mint)/0.9)]"
                      animate={{ top: ["10%", "88%", "10%"] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: [0.45, 0, 0.55, 1] }}
                    />
                    <motion.div
                      className="absolute inset-x-8 top-[10%] h-8 bg-gradient-to-b from-mint/25 to-transparent blur-md"
                      animate={{ top: ["10%", "88%", "10%"] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: [0.45, 0, 0.55, 1] }}
                    />
                  </div>
                </div>
              </motion.div>

              <AnimatePresence>
                {burst ? (
                  <motion.div
                    key="burst"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.15 }}
                    transition={{ duration: 0.35 }}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <div className="h-44 w-44 rounded-full bg-mint/20 blur-3xl" />
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            <SurfaceCard padding="md" className="mx-auto w-full max-w-md">
              <p className="font-tight text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-subtle">
                Last payload
              </p>
              <p className="mt-2 font-mono text-[15px] font-medium tracking-[0.08em] text-fg">
                {lastCode ?? "—"}
              </p>
            </SurfaceCard>
          </div>
        )}
      </div>
    </div>
  );
}

function Corner({ accent }: { accent: "tl" | "tr" | "bl" | "br" }) {
  const pos = {
    tl: "left-0 top-0 border-l-2 border-t-2 rounded-tl-xl",
    tr: "right-0 top-0 border-r-2 border-t-2 rounded-tr-xl",
    bl: "bottom-0 left-0 border-b-2 border-l-2 rounded-bl-xl",
    br: "bottom-0 right-0 border-b-2 border-r-2 rounded-br-xl",
  }[accent];

  return (
    <motion.span
      className={cn(
        "absolute h-8 w-8 border-mint/70",
        pos
      )}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.15, type: "spring", stiffness: 320, damping: 24 }}
    />
  );
}

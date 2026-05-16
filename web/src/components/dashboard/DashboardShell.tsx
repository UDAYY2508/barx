"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { fetchProductByBarcode } from "@/lib/api";
import { playScanSuccessSound, playSoftErrorSound } from "@/lib/audio";
import { useDashboardSocket } from "@/hooks/useDashboardSocket";
import { useAppStore } from "@/store/useAppStore";
import { BarcodeInput } from "@/components/dashboard/BarcodeInput";
import { ConnectionBadge } from "@/components/dashboard/ConnectionBadge";
import { ProductPanel } from "@/components/dashboard/ProductPanel";
import { ScanHistoryPanel } from "@/components/dashboard/ScanHistoryPanel";
import { SessionPanel } from "@/components/dashboard/SessionPanel";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MagneticPress } from "@/components/ui/MagneticPress";
import { staggerContainer, fadeUp } from "@/lib/motion";
import { cn } from "@/lib/cn";

function newSessionId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase();
  }
  return `S${Date.now().toString(36).toUpperCase()}`;
}

function AmbientMesh() {
  return (
    <>
      <div
        className="pointer-events-none fixed -left-32 top-[-10%] h-[420px] w-[420px] rounded-full bg-iris/20 blur-[100px] dark:bg-iris/25"
        aria-hidden
      />
      <div
        className="pointer-events-none fixed bottom-[-20%] right-[-10%] h-[520px] w-[520px] rounded-full bg-mint/10 blur-[120px] dark:bg-mint/15"
        aria-hidden
      />
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-[length:56px_56px] bg-grid-soft-light opacity-[0.35] dark:bg-grid-soft dark:opacity-[0.22]"
        aria-hidden
      />
    </>
  );
}

export function DashboardShell() {
  const sessionId = useAppStore((s) => s.sessionId);
  const setSessionId = useAppStore((s) => s.setSessionId);
  const connection = useAppStore((s) => s.connection);
  const connectionError = useAppStore((s) => s.connectionError);
  const devices = useAppStore((s) => s.devices);
  const barcodeInput = useAppStore((s) => s.barcodeInput);
  const setBarcodeInput = useAppStore((s) => s.setBarcodeInput);
  const product = useAppStore((s) => s.product);
  const productLoading = useAppStore((s) => s.productLoading);
  const setProduct = useAppStore((s) => s.setProduct);
  const setProductLoading = useAppStore((s) => s.setProductLoading);
  const triggerScanFlash = useAppStore((s) => s.triggerScanFlash);
  const pushHistory = useAppStore((s) => s.pushHistory);
  const shouldAcceptBarcode = useAppStore((s) => s.shouldAcceptBarcode);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const theme = useAppStore((s) => s.theme);
  const history = useAppStore((s) => s.history);
  const scanFlash = useAppStore((s) => s.scanFlash);

  const [historyQuery, setHistoryQuery] = useState("");

  useEffect(() => {
    if (!sessionId) setSessionId(newSessionId());
  }, [sessionId, setSessionId]);

  const { reconnect } = useDashboardSocket(sessionId);

  const lookup = useCallback(
    async (raw: string, source: "remote" | "local") => {
      const barcode = raw.trim();
      if (!barcode) {
        toast.message("Enter a barcode first");
        return;
      }
      if (!shouldAcceptBarcode(barcode)) {
        toast.message("Duplicate scan ignored");
        return;
      }

      setBarcodeInput(barcode);
      setProductLoading(true);
      triggerScanFlash();

      const result = await fetchProductByBarcode(barcode);
      setProductLoading(false);

      if ("error" in result && result.notFound) {
        await playSoftErrorSound();
        toast.error("No inventory match for this barcode");
        pushHistory({
          barcode,
          timestamp: new Date().toISOString(),
          source,
        });
        setProduct(null);
        return;
      }

      if ("error" in result) {
        await playSoftErrorSound();
        toast.error("Could not reach inventory API");
        setProduct(null);
        return;
      }

      const p = result.product;
      setProduct(p);
      await playScanSuccessSound();
      toast.success("Product loaded");
      pushHistory({
        barcode,
        timestamp: new Date().toISOString(),
        source,
        productName: p.name,
      });
    },
    [
      pushHistory,
      setBarcodeInput,
      setProduct,
      setProductLoading,
      shouldAcceptBarcode,
      triggerScanFlash,
    ]
  );

  useEffect(() => {
    const onRemote = (e: Event) => {
      const detail = (e as CustomEvent<{ barcode: string }>).detail;
      if (detail?.barcode) void lookup(detail.barcode, "remote");
    };
    window.addEventListener("inventory:remote-scan", onRemote);
    return () => window.removeEventListener("inventory:remote-scan", onRemote);
  }, [lookup]);

  const deviceLine = useMemo(() => {
    if (!devices) return "Awaiting handhelds";
    return `${devices.scanners} scanner · ${devices.desktops} desk`;
  }, [devices]);

  return (
    <>
      <AmbientMesh />
      <main className="relative mx-auto max-w-[1240px] px-4 pb-24 pt-8 md:px-8 md:pb-28 md:pt-12">
        <motion.header
          className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between"
          variants={staggerContainer}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={fadeUp} className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-elevated px-3 py-1 font-tight text-[11px] font-medium uppercase tracking-[0.14em] text-fg-muted shadow-inset">
              <span className="h-1.5 w-1.5 rounded-full bg-mint shadow-[0_0_12px_hsl(var(--mint)/0.6)]" />
              Live inventory
            </div>
            <h1 className="font-display text-display text-balance text-fg">
              Realtime
              <span className="text-fg-muted"> inventory </span>
              scanner
            </h1>
            <p className="max-w-lg font-general text-body-lg text-fg-muted">
              Pair mobile cameras over LAN, stream barcodes with sub-second latency, and surface catalog
              intelligence without leaving the desk.
            </p>
          </motion.div>

          <motion.div variants={fadeUp} className="flex flex-col items-stretch gap-3 sm:items-end">
            <div className="flex flex-wrap items-center justify-end gap-2">
              <MagneticPress
                onClick={toggleTheme}
                className="rounded-full border border-border bg-elevated px-4 py-2 font-tight text-[12px] font-semibold text-fg-muted transition-colors hover:text-fg"
              >
                {theme === "dark" ? "Light" : "Dark"}
              </MagneticPress>
              {connection === "error" || connection === "disconnected" ? (
                <MagneticPress
                  onClick={() => reconnect()}
                  className="rounded-full border border-mint/30 bg-mint/10 px-4 py-2 font-tight text-[12px] font-semibold text-mint"
                >
                  Reconnect
                </MagneticPress>
              ) : null}
            </div>
            <ConnectionBadge state={connection} detail={connectionError} />
          </motion.div>
        </motion.header>

        <motion.div
          className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-8 lg:gap-y-10"
          variants={staggerContainer}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={fadeUp} className="space-y-8 lg:col-span-7 xl:col-span-8">
            <SessionPanel
              sessionId={sessionId}
              onRegenerate={() => {
                setSessionId(newSessionId());
                toast.message("New session issued");
              }}
            />

            <motion.div
              animate={
                scanFlash
                  ? {
                      scale: [1, 1.004, 1],
                      boxShadow: [
                        "0 0 0 0 hsl(var(--accent) / 0)",
                        "0 0 0 1px hsl(var(--accent) / 0.25), 0 24px 60px -28px hsl(var(--accent) / 0.2)",
                        "0 0 0 0 hsl(var(--accent) / 0)",
                      ],
                    }
                  : {}
              }
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5 rounded-2xl"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <SectionLabel>Ingest</SectionLabel>
                  <h2 className="mt-1 font-display text-xl tracking-tight text-fg">Barcode stream</h2>
                </div>
                <p className="font-tight text-[12px] font-medium tracking-tight text-fg-subtle">
                  {deviceLine}
                </p>
              </div>
              <BarcodeInput
                value={barcodeInput}
                onChange={setBarcodeInput}
                onSubmit={() => void lookup(barcodeInput, "local")}
                disabled={productLoading}
              />
              <div className="flex flex-wrap gap-2">
                <MagneticPress
                  onClick={() => void lookup(barcodeInput, "local")}
                  disabled={productLoading}
                  className={cn(
                    "rounded-xl bg-gradient-to-r from-[hsl(258,92%,62%)] to-[hsl(168,72%,42%)] px-6 py-3 font-tight text-[13px] font-semibold text-white shadow-glow disabled:cursor-not-allowed disabled:opacity-40"
                  )}
                >
                  Resolve product
                </MagneticPress>
                <MagneticPress
                  onClick={() => {
                    setBarcodeInput("");
                    setProduct(null);
                  }}
                  className="rounded-xl border border-border bg-elevated px-5 py-3 font-tight text-[13px] font-semibold text-fg-muted transition-colors hover:bg-elevated-2 hover:text-fg"
                >
                  Clear
                </MagneticPress>
              </div>
            </motion.div>

            <motion.div variants={fadeUp}>
              <ProductPanel product={product} loading={productLoading} />
            </motion.div>
          </motion.div>

          <motion.aside
            variants={fadeUp}
            className="space-y-6 lg:col-span-5 xl:col-span-4 lg:sticky lg:top-8 lg:self-start"
          >
            <SurfaceCard padding="md">
              <SectionLabel>Filter</SectionLabel>
              <h3 className="mt-1 font-display text-lg tracking-tight text-fg">History search</h3>
              <input
                value={historyQuery}
                onChange={(e) => setHistoryQuery(e.target.value)}
                placeholder="Code or product title…"
                className="mt-4 w-full rounded-xl border border-border-strong bg-elevated-2 px-4 py-3 font-general text-sm text-fg outline-none transition-shadow placeholder:text-fg-subtle focus:border-accent/35 focus:shadow-[0_0_0_3px_hsl(var(--accent)/0.1)]"
              />
            </SurfaceCard>
            <ScanHistoryPanel items={history} query={historyQuery} />
          </motion.aside>
        </motion.div>
      </main>
    </>
  );
}

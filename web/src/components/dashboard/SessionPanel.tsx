"use client";

import { QRCodeSVG } from "qrcode.react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MagneticPress } from "@/components/ui/MagneticPress";
import { getAppBaseUrl } from "@/lib/env";
import { cn } from "@/lib/cn";

export function SessionPanel({
  sessionId,
  onRegenerate,
}: {
  sessionId: string;
  onRegenerate: () => void;
}) {
  const joinUrl = `${getAppBaseUrl()}/mobile?session=${encodeURIComponent(sessionId)}`;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(sessionId);
      toast.success("Session code copied");
    } catch {
      toast.error("Could not copy");
    }
  };

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      toast.success("Join link copied");
    } catch {
      toast.error("Could not copy");
    }
  };

  return (
    <SurfaceCard>
      <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="min-w-0 space-y-3">
          <SectionLabel>Pairing</SectionLabel>
          <h2 className="font-display text-2xl tracking-tight text-fg md:text-[1.75rem]">Session bridge</h2>
          <p className="max-w-xl font-general text-sm leading-relaxed text-fg-muted">
            Scanners on the same Wi‑Fi join with this code or QR. Rooms stay isolated — rotate the session
            when you hand off hardware.
          </p>
        </div>

        <motion.div
          className="flex flex-col items-center gap-3 lg:pr-2"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
        >
          <div className="rounded-2xl border border-border-strong bg-white p-3 shadow-lift-sm dark:bg-white">
            <QRCodeSVG value={joinUrl} size={128} level="M" includeMargin={false} fgColor="#0c0e14" />
          </div>
          <span className="font-tight text-[11px] font-medium uppercase tracking-[0.16em] text-fg-subtle">
            Scan · join
          </span>
        </motion.div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <motion.div
          layout
          className="flex min-h-[52px] flex-1 items-center rounded-xl border border-border-strong bg-elevated-2 px-4 py-3 font-mono text-sm font-medium tracking-[0.14em] text-fg shadow-inset"
        >
          <span className="truncate">{sessionId}</span>
        </motion.div>
        <div className="flex flex-wrap gap-2 sm:flex-nowrap">
          <MagneticPress
            onClick={copyCode}
            className={cn(
              "inline-flex h-[52px] flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-elevated px-4 font-tight text-[13px] font-semibold text-fg transition-colors hover:bg-elevated-2 sm:flex-initial sm:px-5"
            )}
          >
            <CopyIcon />
            Code
          </MagneticPress>
          <MagneticPress
            onClick={copyUrl}
            className={cn(
              "inline-flex h-[52px] flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-elevated px-4 font-tight text-[13px] font-semibold text-fg transition-colors hover:bg-elevated-2 sm:flex-initial sm:px-5"
            )}
          >
            <LinkIcon />
            Link
          </MagneticPress>
          <MagneticPress
            onClick={onRegenerate}
            title="New session"
            className="inline-flex h-[52px] items-center justify-center gap-2 rounded-xl border border-accent/30 bg-accent/10 px-4 font-tight text-[13px] font-semibold text-accent transition-colors hover:bg-accent/15 sm:px-5"
          >
            <RefreshIcon />
            Rotate
          </MagneticPress>
        </div>
      </div>
    </SurfaceCard>
  );
}

function CopyIcon() {
  return (
    <svg className="h-4 w-4 shrink-0 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg className="h-4 w-4 shrink-0 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M10 13a5 5 0 0 1 0-7l1-1a5 5 0 0 1 7 7l-1 1" />
      <path d="M14 11a5 5 0 0 1 0 7l-1 1a5 5 0 0 1-7-7l1-1" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 21h5v-5" />
    </svg>
  );
}

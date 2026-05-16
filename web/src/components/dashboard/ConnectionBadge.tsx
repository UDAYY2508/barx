"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import type { ConnectionState } from "@/store/useAppStore";

const labels: Record<ConnectionState, string> = {
  disconnected: "Offline",
  connecting: "Connecting",
  connected: "Realtime",
  reconnecting: "Reconnecting",
  error: "Fault",
};

export function ConnectionBadge({
  state,
  detail,
}: {
  state: ConnectionState;
  detail?: string | null;
}) {
  const live = state === "connected";
  const warn = state === "connecting" || state === "reconnecting";
  const bad = state === "error";

  return (
    <div className="flex flex-col items-end gap-2 text-right">
      <motion.div
        layout
        className={cn(
          "relative inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-tight text-[12px] font-medium tracking-tight",
          live &&
            "border-mint/25 bg-elevated-2 text-fg shadow-[inset_0_1px_0_0_hsl(var(--mint)/0.12)]",
          warn &&
            "border-amber-500/20 bg-elevated-2 text-amber-100/95 dark:text-amber-100",
          state === "disconnected" && "border-border bg-elevated-2 text-fg-muted",
          bad && "border-rose-500/25 bg-elevated-2 text-rose-100/95"
        )}
      >
        {live ? (
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-40" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-mint shadow-[0_0_12px_hsl(var(--mint)/0.8)]" />
          </span>
        ) : (
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              warn && "bg-amber-400",
              state === "disconnected" && "bg-fg-subtle",
              bad && "bg-rose-400"
            )}
          />
        )}
        {labels[state]}
      </motion.div>
      {detail ? (
        <p className="max-w-[240px] text-[11px] leading-relaxed tracking-tight text-fg-subtle">{detail}</p>
      ) : null}
    </div>
  );
}

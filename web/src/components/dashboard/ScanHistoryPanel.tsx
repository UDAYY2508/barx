"use client";

import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { ScanHistoryItem } from "@/lib/types";
import { staggerContainer, fadeUp } from "@/lib/motion";

export function ScanHistoryPanel({ items, query }: { items: ScanHistoryItem[]; query: string }) {
  const q = query.trim().toLowerCase();
  const filtered = q
    ? items.filter(
        (h) =>
          h.barcode.toLowerCase().includes(q) ||
          (h.productName && h.productName.toLowerCase().includes(q))
      )
    : items;

  return (
    <SurfaceCard className="flex max-h-[min(560px,calc(100vh-12rem))] flex-col" padding="md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <SectionLabel>Activity</SectionLabel>
          <h2 className="mt-1 font-display text-xl tracking-tight text-fg">Scan timeline</h2>
        </div>
        <motion.span
          layout
          className="rounded-full border border-border bg-elevated-2 px-2.5 py-1 font-tight text-[11px] font-semibold tabular-nums tracking-tight text-fg-muted"
        >
          {filtered.length}
        </motion.span>
      </div>

      <div className="relative mt-6 flex-1 overflow-y-auto pr-1">
        <div className="pointer-events-none absolute bottom-0 left-[7px] top-2 w-px bg-gradient-to-b from-border via-border to-transparent" />

        <LayoutGroup>
          <motion.ul
            className="relative space-y-0"
            variants={staggerContainer}
            initial="hidden"
            animate="show"
          >
            <AnimatePresence initial={false} mode="popLayout">
              {filtered.length === 0 ? (
                <motion.li
                  key="empty"
                  variants={fadeUp}
                  exit={{ opacity: 0 }}
                  className="relative py-12 pl-8 text-left"
                >
                  <span className="absolute left-0 top-14 flex h-3 w-3 -translate-x-px items-center justify-center rounded-full border border-border bg-elevated ring-4 ring-canvas" />
                  <p className="font-display text-base text-fg">
                    {q ? "No matches" : "Quiet channel"}
                  </p>
                  <p className="mt-2 max-w-[240px] font-general text-sm leading-relaxed text-fg-muted">
                    {q
                      ? "Try another filter — codes and product titles both match."
                      : "Scans from paired devices and manual lookups appear here with source and time."}
                  </p>
                </motion.li>
              ) : (
                filtered.map((h, i) => (
                  <motion.li
                    key={h.id}
                    layout
                    variants={fadeUp}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    className="relative pb-6 pl-8 last:pb-2"
                  >
                    <motion.span
                      layout
                      className="absolute left-0 top-2 flex h-3 w-3 -translate-x-px items-center justify-center rounded-full border border-border-strong bg-elevated-2 shadow-[0_0_0_4px_hsl(var(--canvas))]"
                      whileHover={{ scale: 1.15 }}
                    >
                      <span
                        className={
                          h.source === "remote"
                            ? "h-1.5 w-1.5 rounded-full bg-mint shadow-[0_0_10px_hsl(var(--mint)/0.7)]"
                            : "h-1.5 w-1.5 rounded-full bg-fg-subtle"
                        }
                      />
                    </motion.span>
                    {i < filtered.length - 1 ? (
                      <div className="absolute left-[6px] top-5 h-[calc(100%-0.25rem)] w-px bg-border/80" />
                    ) : null}

                    <div className="group rounded-xl border border-border/90 bg-elevated-2/80 px-3.5 py-3 transition-colors duration-200 hover:border-border-strong hover:bg-elevated-2">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-mono text-[13px] font-medium tracking-[0.08em] text-fg">
                          {h.barcode}
                        </p>
                        <span
                          className={
                            h.source === "remote"
                              ? "shrink-0 rounded-md bg-mint/15 px-1.5 py-0.5 font-tight text-[10px] font-semibold uppercase tracking-[0.14em] text-mint"
                              : "shrink-0 rounded-md bg-elevated px-1.5 py-0.5 font-tight text-[10px] font-semibold uppercase tracking-[0.14em] text-fg-subtle"
                          }
                        >
                          {h.source === "remote" ? "Device" : "Local"}
                        </span>
                      </div>
                      <div className="mt-2 flex items-end justify-between gap-2">
                        <p className="min-w-0 truncate font-general text-[13px] text-fg-muted">
                          {h.productName ?? "Unresolved"}
                        </p>
                        <time className="shrink-0 font-mono text-[11px] tabular-nums text-fg-subtle">
                          {new Date(h.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          })}
                        </time>
                      </div>
                    </div>
                  </motion.li>
                ))
              )}
            </AnimatePresence>
          </motion.ul>
        </LayoutGroup>
      </div>
    </SurfaceCard>
  );
}

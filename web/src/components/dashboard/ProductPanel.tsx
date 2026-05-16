"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { cn } from "@/lib/cn";
import type { InventoryProduct } from "@/lib/types";
import { springSoft } from "@/lib/motion";

function statusLabel(s: InventoryProduct["stockStatus"]) {
  if (s === "out_of_stock") return "Out of stock";
  if (s === "low_stock") return "Low stock";
  return "In stock";
}

export function ProductPanel({
  product,
  loading,
}: {
  product: InventoryProduct | null;
  loading: boolean;
}) {
  return (
    <SurfaceCard accent className="min-h-[360px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-1">
          <SectionLabel>Catalog</SectionLabel>
          <h2 className="font-display text-display-sm text-fg md:text-[2.125rem]">Product detail</h2>
          <p className="max-w-lg font-general text-sm leading-relaxed text-fg-muted">
            Enriched from your local inventory JSON — image, identifiers, and stock posture update as
            scans land.
          </p>
        </div>
        {loading ? (
          <motion.div
            className="h-10 w-10 rounded-full border-2 border-border border-t-accent"
            animate={{ rotate: 360 }}
            transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
          />
        ) : null}
      </div>

      <AnimatePresence mode="wait">
        {!product && !loading ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={springSoft}
            className="relative mt-10 overflow-hidden rounded-2xl border border-dashed border-border bg-elevated-2/50 px-6 py-14 text-center"
          >
            <motion.div
              aria-hidden
              className="pointer-events-none absolute -left-16 top-1/2 h-48 w-48 -translate-y-1/2 rounded-full bg-accent/15 blur-3xl"
              animate={{ opacity: [0.35, 0.55, 0.35] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            />
            <p className="relative font-display text-lg text-fg">Awaiting a scan</p>
            <p className="relative mx-auto mt-2 max-w-sm font-general text-sm leading-relaxed text-fg-muted">
              Stream a code from mobile or enter one manually. We&apos;ll resolve SKU, price band, and
              on-hand balance in one beat.
            </p>
          </motion.div>
        ) : null}

        {loading ? (
          <motion.div
            key="load"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-10 space-y-5"
          >
            <div className="grid gap-6 md:grid-cols-[minmax(0,200px)_1fr]">
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-elevated-2">
                <motion.div
                  className="absolute inset-0 bg-shimmer bg-[length:200%_100%]"
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg, transparent, hsl(var(--fg) / 0.06), transparent)",
                  }}
                />
              </div>
              <div className="space-y-3 pt-1">
                <div className="h-6 w-3/4 max-w-md rounded-md bg-elevated-2">
                  <motion.div
                    className="h-full w-1/3 rounded-md bg-fg/5"
                    animate={{ x: ["0%", "220%"] }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                  />
                </div>
                <div className="h-4 w-1/2 rounded bg-elevated-2" />
                <div className="h-4 w-2/5 rounded bg-elevated-2" />
              </div>
            </div>
          </motion.div>
        ) : null}

        {product && !loading ? (
          <motion.div
            key={product.barcode}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="mt-8 grid gap-8 md:grid-cols-[minmax(0,220px)_1fr] md:gap-10"
          >
            <motion.div
              className="relative aspect-square overflow-hidden rounded-2xl border border-border-strong/80 bg-elevated-2 shadow-lift-sm"
              whileHover={{ y: -2 }}
              transition={springSoft}
            >
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="240px"
                className="object-cover"
                priority
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas/40 to-transparent" />
            </motion.div>
            <div className="flex min-w-0 flex-col gap-5">
              <div>
                <h3 className="font-display text-2xl leading-tight tracking-tight text-fg md:text-[1.75rem]">
                  {product.name}
                </h3>
                <p className="mt-2 font-general text-sm text-fg-muted">{product.category}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Tag>SKU · {product.sku}</Tag>
                <Tag>EAN · {product.barcode}</Tag>
                <Tag
                  className={cn(
                    product.stockStatus === "out_of_stock" &&
                      "border-rose-500/30 text-rose-600 dark:text-rose-200",
                    product.stockStatus === "low_stock" &&
                      "border-amber-500/35 text-amber-700 dark:text-amber-100",
                    product.stockStatus === "in_stock" &&
                      "border-mint/40 text-emerald-700 dark:text-mint"
                  )}
                >
                  {statusLabel(product.stockStatus)}
                </Tag>
              </div>
              <div className="mt-auto grid grid-cols-2 gap-6 border-t border-border pt-6">
                <div>
                  <p className="font-tight text-[11px] font-medium uppercase tracking-[0.12em] text-fg-subtle">
                    Unit price
                  </p>
                  <p className="mt-1 font-display text-3xl tabular-nums tracking-tight text-fg">
                    ${product.price.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="font-tight text-[11px] font-medium uppercase tracking-[0.12em] text-fg-subtle">
                    On hand
                  </p>
                  <p className="mt-1 font-display text-3xl tabular-nums tracking-tight text-fg">
                    {product.stock}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </SurfaceCard>
  );
}

function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "rounded-full border border-border bg-elevated-2 px-3 py-1 font-tight text-[12px] font-medium tracking-tight text-fg-muted",
        className
      )}
    >
      {children}
    </span>
  );
}

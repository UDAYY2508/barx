import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

/**
 * Layered surface with intentional depth — not full glassmorphism.
 */
export function SurfaceCard({
  children,
  className,
  accent,
  padding = "md",
}: {
  children: ReactNode;
  className?: string;
  accent?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}) {
  const pad =
    padding === "none"
      ? ""
      : padding === "sm"
        ? "p-4 md:p-5"
        : padding === "lg"
          ? "p-6 md:p-8"
          : "p-5 md:p-6";

  return (
    <div
      className={cn(
        "group relative isolate overflow-hidden rounded-2xl border border-border/80 bg-elevated text-fg shadow-lift-sm md:rounded-[1.25rem]",
        accent &&
          "ring-1 ring-inset ring-accent/15 shadow-[0_0_0_1px_hsl(var(--accent)/0.08),0_20px_50px_-28px_hsl(var(--accent)/0.2)]",
        pad,
        className
      )}
    >
      {accent ? (
        <div
          className="pointer-events-none absolute inset-0 z-0 opacity-90"
          style={{
            background:
              "linear-gradient(125deg, hsl(var(--accent) / 0.12) 0%, transparent 42%, hsl(var(--mint) / 0.06) 88%)",
          }}
        />
      ) : null}
      <div className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-br from-white/[0.04] via-transparent to-transparent dark:from-white/[0.05]" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

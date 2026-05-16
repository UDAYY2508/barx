import type { ReactNode } from "react";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { cn } from "@/lib/cn";

/** @deprecated Prefer `SurfaceCard`; kept for stable imports. */
export function GlassCard({
  children,
  className,
  glow,
}: {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}) {
  return (
    <SurfaceCard accent={glow} className={cn(className)}>
      {children}
    </SurfaceCard>
  );
}

import { cn } from "@/lib/cn";

export function SectionLabel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "font-tight text-[11px] font-medium uppercase tracking-[0.14em] text-fg-muted",
        className
      )}
    >
      {children}
    </p>
  );
}

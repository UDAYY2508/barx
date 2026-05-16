"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

interface BarcodeInputProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  aggressiveFocus?: boolean;
}

export function BarcodeInput({
  value,
  onChange,
  onSubmit,
  disabled,
  aggressiveFocus = true,
}: BarcodeInputProps) {
  const ref = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);

  const focus = useCallback(() => {
    if (!aggressiveFocus || disabled) return;
    ref.current?.focus();
  }, [aggressiveFocus, disabled]);

  useEffect(() => {
    focus();
    const id = window.setInterval(() => focus(), 2800);
    return () => window.clearInterval(id);
  }, [focus]);

  return (
    <motion.div layout className="relative">
      <motion.div
        aria-hidden
        animate={{
          opacity: focused && !disabled ? 1 : 0,
          scale: focused && !disabled ? 1 : 0.98,
        }}
        transition={{ duration: 0.25 }}
        className="pointer-events-none absolute -inset-[2px] rounded-[1.08rem] md:rounded-[1.18rem]"
        style={{
          background:
            "linear-gradient(125deg, hsl(var(--accent) / 0.22), hsl(var(--mint) / 0.1) 50%, transparent 72%)",
          filter: "blur(16px)",
        }}
      />
      <input
        ref={ref}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        spellCheck={false}
        placeholder="Aim scanner or type EAN / SKU…"
        value={value}
        disabled={disabled}
        onFocus={() => setFocused(true)}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onSubmit();
          }
        }}
        onBlur={() => {
          setFocused(false);
          if (!aggressiveFocus) return;
          window.setTimeout(() => focus(), 60);
        }}
        className={cn(
          "relative z-10 w-full rounded-2xl border border-border-strong/90 bg-elevated-2 px-5 py-[1.125rem] font-mono text-[1.0625rem] leading-snug tracking-[0.06em] text-fg shadow-inset outline-none transition-[border-color,box-shadow] duration-200",
          "placeholder:text-fg-subtle/75",
          "focus:border-accent/40 focus:shadow-[0_0_0_3px_hsl(var(--accent)/0.12)]",
          "disabled:cursor-not-allowed disabled:opacity-45",
          "light:border-border light:bg-white light:shadow-sm"
        )}
      />
    </motion.div>
  );
}

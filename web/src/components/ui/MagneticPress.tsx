"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

const tap = { scale: 0.97 };
const hover = { scale: 1.015, transition: { type: "spring", stiffness: 500, damping: 28 } };

export function MagneticPress({
  className,
  children,
  ...props
}: HTMLMotionProps<"button"> & { children: ReactNode }) {
  return (
    <motion.button
      type="button"
      whileHover={hover}
      whileTap={tap}
      transition={{ type: "spring", stiffness: 520, damping: 32 }}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.button>
  );
}

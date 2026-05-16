"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function HomePage() {
  return (
    <div className="relative min-h-dvh">
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed left-0 right-0 top-0 z-30 flex justify-end p-4 md:p-6"
      >
        <motion.span
          className="pointer-events-auto inline-block"
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: "spring", stiffness: 480, damping: 28 }}
        >
          <Link
            href="/mobile"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-elevated/90 px-4 py-2.5 font-tight text-[13px] font-semibold text-fg shadow-lift-sm backdrop-blur-md transition-colors hover:border-border-strong"
          >
            <span className="flex h-2 w-2 rounded-full bg-mint shadow-[0_0_10px_hsl(var(--mint)/0.7)]" />
            Mobile scanner
          </Link>
        </motion.span>
      </motion.header>
      <DashboardShell />
    </div>
  );
}

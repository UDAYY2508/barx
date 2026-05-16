"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";

const MobileScanner = dynamic(
  () => import("@/components/mobile/MobileScanner").then((m) => m.MobileScanner),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-dvh items-center justify-center text-white/60">
        <div className="h-10 w-10 animate-pulse rounded-full bg-white/10" />
      </div>
    ),
  }
);

export default function MobilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#05060a] text-white/60">
          <div className="h-10 w-10 animate-pulse rounded-full bg-white/10" />
        </div>
      }
    >
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-dvh">
        <MobileScanner />
      </motion.div>
    </Suspense>
  );
}

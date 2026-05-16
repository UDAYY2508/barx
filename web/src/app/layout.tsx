import type { Metadata, Viewport } from "next";
import { Inter_Tight } from "next/font/google";
import { Geist_Mono } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
import "./globals.css";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Realtime Inventory Scanner",
  description: "Premium dashboard + mobile barcode scanner with Socket.IO sessions",
};

export const viewport: Viewport = {
  themeColor: "#0c0e14",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,600,700&f[]=clash-display@500,600,700&f[]=general-sans@400,500,600,700&display=swap"
        />
      </head>
      <body
        className={`${interTight.variable} ${geistMono.variable} font-sans text-fg antialiased`}
      >
        <div className="min-h-dvh bg-canvas bg-mesh-light dark:bg-mesh">
          <AppProviders>{children}</AppProviders>
        </div>
      </body>
    </html>
  );
}

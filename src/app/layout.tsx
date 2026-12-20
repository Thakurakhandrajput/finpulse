import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Navbar } from "@/components/Navbar";
import { AuthModal } from "@/components/AuthModal";
import { PageTransition } from "@/components/PageTransition";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FinPulse — Live Stocks, Crypto & Financial News",
  description:
    "Track live Indian & Global Stocks, Cryptocurrencies, Market Indices, Aggregated Financial News, and Community Insights.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 pb-16 lg:pb-0">
        <AppProvider>
          <Suspense fallback={<div className="h-16 bg-white border-b border-slate-200" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1">
            <Suspense fallback={<div className="max-w-7xl mx-auto p-8 text-sm text-slate-400">Loading markets...</div>}>
              <PageTransition>{children}</PageTransition>
            </Suspense>
          </main>
          <footer className="border-t border-slate-200 bg-white mt-12 py-6 px-4 sm:px-6">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
              <p>
                <span className="font-bold text-slate-800">FinPulse</span> —
                Stocks, Crypto & Aggregated Market News
              </p>
              <p>
                Market data via CoinGecko & Yahoo Finance • News aggregated from
                external publishers
              </p>
            </div>
          </footer>
          <AuthModal />
        </AppProvider>
      </body>
    </html>
  );
}

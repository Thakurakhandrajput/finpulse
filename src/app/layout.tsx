import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Navbar } from "@/components/Navbar";
import { AuthModal } from "@/components/AuthModal";
import { PageTransition } from "@/components/PageTransition";
import { AdBanner } from "@/components/AdBanner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FinPulse — Global Stocks, Crypto, Rankings, AI & News",
  description:
    "Track live Global Stocks, Cryptocurrencies, Market Indices, Multi-Currency Prices, Richest Companies & Billionaires, Location-Wise News, and AI Investment Q&A.",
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
          <AdBanner variant="top-strip" />
          <Suspense
            fallback={<div className="h-16 bg-white border-b border-slate-200" />}
          >
            <Navbar />
          </Suspense>
          <main className="flex-1">
            <Suspense
              fallback={
                <div className="max-w-7xl mx-auto p-8 text-sm text-slate-400">
                  Loading global markets...
                </div>
              }
            >
              <PageTransition>{children}</PageTransition>
            </Suspense>
          </main>

          <div className="max-w-7xl mx-auto w-full px-3.5 sm:px-6 mt-8">
            <AdBanner variant="footer-banner" />
          </div>

          <footer className="border-t border-slate-200 bg-white mt-8 py-8 px-4 sm:px-6">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-500">
              <div>
                <p className="text-sm font-extrabold text-slate-900">
                  Fin<span className="text-blue-600">Pulse</span>
                </p>
                <p className="mt-1">
                  Global Stocks, Crypto, Multi-Currency FX, Rankings, Regional News & AI Q&A
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 font-semibold text-slate-600">
                <Link href="/" className="hover:text-blue-600">
                  Markets
                </Link>
                <Link href="/stocks" className="hover:text-blue-600">
                  Global Stocks
                </Link>
                <Link href="/crypto" className="hover:text-blue-600">
                  Crypto
                </Link>
                <Link href="/rankings" className="hover:text-blue-600">
                  Rankings
                </Link>
                <Link href="/news" className="hover:text-blue-600">
                  News
                </Link>
                <Link href="/ai" className="hover:text-blue-600">
                  AI Q&A
                </Link>
              </div>
              <p className="text-[11px] text-slate-400">
                Market data via CoinGecko, Yahoo Finance & ExchangeRate API
              </p>
            </div>
          </footer>
          <AuthModal />
        </AppProvider>
      </body>
    </html>
  );
}

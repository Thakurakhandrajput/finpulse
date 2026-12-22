"use client";

import React from "react";
import { NewsSection } from "@/components/NewsSection";
import { AdBanner } from "@/components/AdBanner";

export default function NewsPage() {
  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-5">
      <AdBanner variant="leaderboard" />
      <NewsSection />
    </div>
  );
}

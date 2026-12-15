"use client";

import { useAppState } from "@/lib/app-state-context";
import { GiftBlinkSection } from "./GiftBlinkSection";

export function GiftPageClient() {
  const { data, currency, fxRate } = useAppState();

  return (
    <div className="pt-12 sm:pt-16">
      <GiftBlinkSection
        assets={data.assets}
        currency={currency}
        fxRate={fxRate}
      />
    </div>
  );
}

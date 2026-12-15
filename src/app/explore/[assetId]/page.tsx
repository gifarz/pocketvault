import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CURATED_SOLANA_RWAS } from "@/lib/rwa-catalog";
import { AssetDetailClient } from "@/components/AssetDetailClient";

export function generateStaticParams() {
  return CURATED_SOLANA_RWAS.map((asset) => ({
    assetId: asset.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ assetId: string }>;
}): Promise<Metadata> {
  const { assetId } = await params;
  const asset = CURATED_SOLANA_RWAS.find((a) => a.id === assetId);
  if (!asset) {
    return { title: "Asset Not Found" };
  }
  return {
    title: `${asset.shortName} (${asset.tokenSymbol}) on Solana`,
    description: `${asset.plainEnglishSummary} Inspect live CoinGecko Fair Price Check, historical chart, and Solana DEX pool depth.`,
    alternates: {
      canonical: `/explore/${asset.id}`,
    },
  };
}

export default async function AssetDetailPage({
  params,
}: {
  params: Promise<{ assetId: string }>;
}) {
  const { assetId } = await params;
  const exists = CURATED_SOLANA_RWAS.some((a) => a.id === assetId);
  if (!exists) notFound();

  return <AssetDetailClient assetId={assetId} />;
}

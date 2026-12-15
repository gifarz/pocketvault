export type SafetyVerdict = "safe" | "caution" | "high-risk";

export interface SafetyCheckItem {
  id: string;
  label: string;
  detail: string;
  status: "pass" | "warn" | "fail";
}

export interface CheckedPoolInfo {
  name: string;
  dex: string;
  address: string;
  liquidityUsd: number;
  volume24hUsd: number;
  buys24h: number;
  sells24h: number;
  ageDays: number | null;
}

export interface TokenSearchMatch {
  address: string;
  name: string;
  symbol: string;
  priceUsd: number;
  liquidityUsd: number;
  dex: string;
}

export interface TokenCheckPayload {
  query: string;
  token: {
    address: string;
    name: string;
    symbol: string;
    imageUrl: string | null;
    priceUsd: number;
    change24hPct: number;
    fdvUsd: number | null;
    marketCapUsd: number | null;
    volume24hUsd: number;
    totalLiquidityUsd: number;
    gtScore: number | null;
    description: string | null;
    websites: string[];
  };
  scorecard: {
    score: number;
    verdict: SafetyVerdict;
    verdictLabel: string;
    summary: string;
    buyPressurePct: number;
    buys24h: number;
    sells24h: number;
    oldestPoolAgeDays: number | null;
    checks: SafetyCheckItem[];
  };
  pools: CheckedPoolInfo[];
  matches: TokenSearchMatch[];
  dataSource:
    | "coingecko-onchain-pro"
    | "coingecko-geckoterminal"
    | "solana-dex-fallback";
  checkedAt: string;
}

interface CoinGeckoEnv {
  COINGECKO_API_KEY?: string;
}

const SOLANA_MINT_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

async function fetchJson<T>(
  url: string,
  headers: Record<string, string>,
  timeoutMs = 7000
): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "PocketVault/1.0 (+https://pocketvault-sol.pages.dev)",
        ...headers,
      },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function getOnchainBase(envOverride?: CoinGeckoEnv): {
  baseUrl: string;
  headers: Record<string, string>;
  source: "coingecko-onchain-pro" | "coingecko-geckoterminal";
} {
  const proKey = (
    envOverride?.COINGECKO_API_KEY ?? process.env.COINGECKO_API_KEY
  )?.trim();
  if (proKey) {
    return {
      baseUrl: "https://pro-api.coingecko.com/api/v3/onchain",
      headers: {
        accept: "application/json",
        "x-cg-pro-api-key": proKey,
      },
      source: "coingecko-onchain-pro",
    };
  }
  return {
    baseUrl: "https://api.geckoterminal.com/api/v2",
    headers: {
      accept: "application/json;version=20230302",
    },
    source: "coingecko-geckoterminal",
  };
}

function daysSince(isoDate?: string | null): number | null {
  if (!isoDate) return null;
  const ts = Date.parse(isoDate);
  if (!Number.isFinite(ts)) return null;
  return Math.max(0, Math.floor((Date.now() - ts) / (1000 * 60 * 60 * 24)));
}

function formatDexName(raw?: string): string {
  if (!raw) return "Solana DEX";
  return raw
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

interface RawPoolItem {
  id?: string;
  attributes?: {
    name?: string;
    address?: string;
    base_token_price_usd?: string;
    reserve_in_usd?: string;
    volume_usd?: { h24?: string };
    price_change_percentage?: { h24?: string };
    pool_created_at?: string;
    transactions?: {
      h24?: { buys?: number; sells?: number };
    };
  };
  relationships?: {
    dex?: { data?: { id?: string } };
    base_token?: { data?: { id?: string } };
  };
}

interface RawTokenResponse {
  data?: {
    attributes?: {
      address?: string;
      name?: string;
      symbol?: string;
      image_url?: string | null;
      price_usd?: string | null;
      fdv_usd?: string | null;
      market_cap_usd?: string | null;
      total_reserve_in_usd?: string | null;
      volume_usd?: { h24?: string | null };
    };
  };
  included?: RawPoolItem[];
}

interface RawTokenInfoResponse {
  data?: {
    attributes?: {
      name?: string;
      symbol?: string;
      image_url?: string | null;
      gt_score?: number | null;
      description?: string | null;
      websites?: string[];
    };
  };
}

interface RawSearchPoolsResponse {
  data?: RawPoolItem[];
}

interface RawDexScreenerPair {
  chainId?: string;
  dexId?: string;
  pairAddress?: string;
  baseToken?: { address?: string; name?: string; symbol?: string };
  quoteToken?: { symbol?: string };
  priceUsd?: string;
  txns?: { h24?: { buys?: number; sells?: number } };
  volume?: { h24?: number };
  priceChange?: { h24?: number };
  liquidity?: { usd?: number };
  fdv?: number;
  marketCap?: number;
  pairCreatedAt?: number;
  info?: { imageUrl?: string; websites?: Array<{ url?: string }> };
}

function buildScorecard(params: {
  symbol: string;
  totalLiquidityUsd: number;
  poolsCount: number;
  oldestPoolAgeDays: number | null;
  buys24h: number;
  sells24h: number;
  gtScore: number | null;
}) {
  const {
    symbol,
    totalLiquidityUsd,
    poolsCount,
    oldestPoolAgeDays,
    buys24h,
    sells24h,
    gtScore,
  } = params;
  const totalTx = buys24h + sells24h;
  const buyPressurePct =
    totalTx > 0 ? Math.round((buys24h / totalTx) * 100) : 50;

  const checks: SafetyCheckItem[] = [];
  let score = 50;

  if (totalLiquidityUsd >= 250_000) {
    score += 22;
    checks.push({
      id: "liquidity",
      label: "Deep Solana pool liquidity",
      detail: `Over $${Math.round(totalLiquidityUsd).toLocaleString()} locked across ${poolsCount} active Solana pools — low slippage for everyday swaps.`,
      status: "pass",
    });
  } else if (totalLiquidityUsd >= 50_000) {
    score += 8;
    checks.push({
      id: "liquidity",
      label: "Moderate pool liquidity",
      detail: `$${Math.round(totalLiquidityUsd).toLocaleString()} in pool depth. Fine for small amounts, but larger swaps may move the price.`,
      status: "warn",
    });
  } else {
    score -= 22;
    checks.push({
      id: "liquidity",
      label: "Thin liquidity warning",
      detail: `Only $${Math.round(totalLiquidityUsd).toLocaleString()} in Solana pool depth. You could lose value to high slippage or get stuck exiting.`,
      status: "fail",
    });
  }

  if (oldestPoolAgeDays !== null) {
    if (oldestPoolAgeDays >= 60) {
      score += 12;
      checks.push({
        id: "age",
        label: "Established trading history",
        detail: `Top Solana liquidity pool has been active for ${oldestPoolAgeDays} days.`,
        status: "pass",
      });
    } else if (oldestPoolAgeDays >= 7) {
      score += 2;
      checks.push({
        id: "age",
        label: "Relatively new pool",
        detail: `Oldest tracked Solana pool is ${oldestPoolAgeDays} days old. Treat newer tokens with extra care.`,
        status: "warn",
      });
    } else {
      score -= 14;
      checks.push({
        id: "age",
        label: "Brand-new pool (< 7 days)",
        detail: `Created ${oldestPoolAgeDays} day(s) ago. Brand-new pools carry elevated rug and volatility risk.`,
        status: "fail",
      });
    }
  }

  if (totalTx >= 20) {
    if (buyPressurePct >= 42 && buyPressurePct <= 72) {
      score += 8;
      checks.push({
        id: "flow",
        label: "Balanced two-way market",
        detail: `${buyPressurePct}% buys vs ${100 - buyPressurePct}% sells across ${totalTx.toLocaleString()} trades in the last 24h.`,
        status: "pass",
      });
    } else if (buyPressurePct < 35) {
      score -= 8;
      checks.push({
        id: "flow",
        label: "Heavy sell pressure",
        detail: `${100 - buyPressurePct}% of 24h transactions are sells (${sells24h.toLocaleString()} sells vs ${buys24h.toLocaleString()} buys).`,
        status: "warn",
      });
    } else {
      checks.push({
        id: "flow",
        label: "One-sided momentum",
        detail: `${buyPressurePct}% buys in the last 24h (${buys24h.toLocaleString()} buys vs ${sells24h.toLocaleString()} sells). Watch for sudden pullbacks.`,
        status: "warn",
      });
    }
  } else {
    score -= 6;
    checks.push({
      id: "flow",
      label: "Low 24h trading activity",
      detail: `Only ${totalTx} recorded swaps in the past 24 hours across tracked pools.`,
      status: "warn",
    });
  }

  if (gtScore !== null) {
    if (gtScore >= 65) {
      score += 10;
      checks.push({
        id: "gt-score",
        label: `Strong CoinGecko Trust Score (${gtScore}/100)`,
        detail:
          "Verified metadata, healthy pool metrics, and active Solana market presence.",
        status: "pass",
      });
    } else if (gtScore >= 40) {
      checks.push({
        id: "gt-score",
        label: `Moderate CoinGecko Trust Score (${gtScore}/100)`,
        detail:
          "Standard onchain profile — double-check the mint address and project website before swapping.",
        status: "warn",
      });
    } else {
      score -= 10;
      checks.push({
        id: "gt-score",
        label: `Low CoinGecko Trust Score (${gtScore}/100)`,
        detail:
          "Limited verification or weak pool health signals detected by CoinGecko Onchain.",
        status: "fail",
      });
    }
  }

  score = Math.max(8, Math.min(99, score));
  const verdict: SafetyVerdict =
    score >= 70 ? "safe" : score >= 45 ? "caution" : "high-risk";

  const verdictLabel =
    verdict === "safe"
      ? "Looks healthy"
      : verdict === "caution"
        ? "Use caution"
        : "High risk / thin liquidity";

  const summary =
    verdict === "safe"
      ? `${symbol} has strong Solana pool depth and healthy trading activity. Always verify the mint address before swapping.`
      : verdict === "caution"
        ? `${symbol} has mixed liquidity or momentum signals. Keep trade sizes small and watch slippage.`
        : `${symbol} shows thin Solana liquidity or elevated risk signals. Consider saving in verified RWAs like Gold or S&P 500 instead.`;

  return {
    score,
    verdict,
    verdictLabel,
    summary,
    buyPressurePct,
    buys24h,
    sells24h,
    oldestPoolAgeDays,
    checks,
  };
}

export async function checkViaDexScreenerFallback(
  rawQuery: string
): Promise<TokenCheckPayload | null> {
  const query = rawQuery.replace(/\s*\([^)]*\)\s*/g, " ").trim();
  if (!query) return null;
  const isMint = SOLANA_MINT_RE.test(query);
  const url = isMint
    ? `https://api.dexscreener.com/latest/dex/tokens/${encodeURIComponent(query)}`
    : `https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(query)}`;

  let res: { pairs?: RawDexScreenerPair[] } | null = null;
  try {
    const r = await fetch(url);
    if (r.ok) {
      res = (await r.json()) as { pairs?: RawDexScreenerPair[] };
    }
  } catch {
    res = null;
  }

  const solPairs = (res?.pairs ?? [])
    .filter((p) => p.chainId === "solana" && (p.liquidity?.usd ?? 0) > 0)
    .sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0));

  if (solPairs.length === 0) return null;

  const seenMints = new Set<string>();
  const matches: TokenSearchMatch[] = [];
  for (const p of solPairs) {
    const addr = p.baseToken?.address ?? "";
    if (!addr || seenMints.has(addr)) continue;
    seenMints.add(addr);
    matches.push({
      address: addr,
      name: `${p.baseToken?.symbol ?? "TOKEN"} / ${p.quoteToken?.symbol ?? "SOL"}`,
      symbol: (p.baseToken?.symbol ?? "TOKEN").toUpperCase(),
      priceUsd: Number(p.priceUsd ?? 0),
      liquidityUsd: Number(p.liquidity?.usd ?? 0),
      dex: formatDexName(p.dexId),
    });
    if (matches.length >= 5) break;
  }

  const targetMint = isMint ? query : matches[0]?.address;
  const tokenPairs = solPairs
    .filter((p) => p.baseToken?.address === targetMint)
    .slice(0, 6);
  const activePairs = tokenPairs.length > 0 ? tokenPairs : solPairs.slice(0, 6);
  const primary = activePairs[0];

  const pools: CheckedPoolInfo[] = activePairs.map((p) => ({
    name: `${p.baseToken?.symbol ?? "TOKEN"} / ${p.quoteToken?.symbol ?? "USDC"}`,
    dex: formatDexName(p.dexId),
    address: p.pairAddress ?? "",
    liquidityUsd: Number(p.liquidity?.usd ?? 0),
    volume24hUsd: Number(p.volume?.h24 ?? 0),
    buys24h: Number(p.txns?.h24?.buys ?? 0),
    sells24h: Number(p.txns?.h24?.sells ?? 0),
    ageDays: p.pairCreatedAt
      ? Math.max(0, Math.floor((Date.now() - p.pairCreatedAt) / 86_400_000))
      : null,
  }));

  const totalLiquidityUsd = pools.reduce((s, p) => s + p.liquidityUsd, 0);
  const volume24hUsd = pools.reduce((s, p) => s + p.volume24hUsd, 0);
  const buys24h = pools.reduce((s, p) => s + p.buys24h, 0);
  const sells24h = pools.reduce((s, p) => s + p.sells24h, 0);
  const ages = pools
    .map((p) => p.ageDays)
    .filter((d): d is number => d !== null);
  const oldestPoolAgeDays = ages.length > 0 ? Math.max(...ages) : null;
  const symbol = (primary.baseToken?.symbol ?? "TOKEN").toUpperCase();

  return {
    query,
    token: {
      address: primary.baseToken?.address ?? targetMint,
      name: primary.baseToken?.name ?? symbol,
      symbol,
      imageUrl: primary.info?.imageUrl ?? null,
      priceUsd: Number(primary.priceUsd ?? 0),
      change24hPct: Number(primary.priceChange?.h24 ?? 0),
      fdvUsd: primary.fdv ?? null,
      marketCapUsd: primary.marketCap ?? null,
      volume24hUsd,
      totalLiquidityUsd,
      gtScore: null,
      description: null,
      websites: (primary.info?.websites ?? [])
        .map((w) => w.url)
        .filter((u): u is string => Boolean(u))
        .slice(0, 2),
    },
    scorecard: buildScorecard({
      symbol,
      totalLiquidityUsd,
      poolsCount: pools.length,
      oldestPoolAgeDays,
      buys24h,
      sells24h,
      gtScore: null,
    }),
    pools,
    matches: isMint ? [] : matches,
    dataSource: "solana-dex-fallback",
    checkedAt: new Date().toISOString(),
  };
}

export async function checkSolanaToken(
  rawQuery: string,
  envOverride?: CoinGeckoEnv
): Promise<TokenCheckPayload | null> {
  // Strip helper labels like "SPYx (S&P 500)" -> "SPYx"
  const query = rawQuery.replace(/\s*\([^)]*\)\s*/g, " ").trim();
  if (!query) return null;

  const primary = getOnchainBase(envOverride);
  const fallback = {
    baseUrl: "https://api.geckoterminal.com/api/v2",
    headers: { accept: "application/json;version=20230302" },
    source: "coingecko-geckoterminal" as const,
  };

  let resolvedMint = SOLANA_MINT_RE.test(query) ? query : "";
  const matches: TokenSearchMatch[] = [];
  let activeSource:
    | "coingecko-onchain-pro"
    | "coingecko-geckoterminal"
    | "solana-dex-fallback" = primary.source;

  // Step 1: If not a mint address, search Solana pools via CoinGecko Onchain / GeckoTerminal
  if (!resolvedMint) {
    const searchPath = `/search/pools?query=${encodeURIComponent(
      query
    )}&network=solana&page=1`;
    let searchRes = await fetchJson<RawSearchPoolsResponse>(
      `${primary.baseUrl}${searchPath}`,
      primary.headers
    );
    if (!searchRes?.data?.length && primary.source === "coingecko-onchain-pro") {
      searchRes = await fetchJson<RawSearchPoolsResponse>(
        `${fallback.baseUrl}${searchPath}`,
        fallback.headers
      );
      if (searchRes?.data?.length) activeSource = fallback.source;
    }

    const rawPools = searchRes?.data ?? [];
    const seenMints = new Set<string>();

    for (const p of rawPools) {
      const baseId = p.relationships?.base_token?.data?.id ?? "";
      const mint = baseId.startsWith("solana_")
        ? baseId.slice("solana_".length)
        : "";
      if (!mint || seenMints.has(mint)) continue;
      seenMints.add(mint);

      const pairName = p.attributes?.name ?? "Unknown";
      const symbolGuess = pairName.split("/")[0]?.trim() || "TOKEN";
      matches.push({
        address: mint,
        name: pairName,
        symbol: symbolGuess,
        priceUsd: Number(p.attributes?.base_token_price_usd ?? 0),
        liquidityUsd: Number(p.attributes?.reserve_in_usd ?? 0),
        dex: formatDexName(p.relationships?.dex?.data?.id),
      });
      if (matches.length >= 5) break;
    }

    if (matches.length === 0) {
      return await checkViaDexScreenerFallback(query);
    }
    resolvedMint = matches[0].address;
  }

  // Step 2: Fetch token + top pools + token info in parallel
  const tokenPath = `/networks/solana/tokens/${encodeURIComponent(
    resolvedMint
  )}?include=top_pools`;
  const infoPath = `/networks/solana/tokens/${encodeURIComponent(
    resolvedMint
  )}/info`;

  let [tokenRes, infoRes] = await Promise.all([
    fetchJson<RawTokenResponse>(`${primary.baseUrl}${tokenPath}`, primary.headers),
    fetchJson<RawTokenInfoResponse>(`${primary.baseUrl}${infoPath}`, primary.headers),
  ]);

  if (!tokenRes?.data && primary.source === "coingecko-onchain-pro") {
    activeSource = fallback.source;
    [tokenRes, infoRes] = await Promise.all([
      fetchJson<RawTokenResponse>(`${fallback.baseUrl}${tokenPath}`, fallback.headers),
      fetchJson<RawTokenInfoResponse>(`${fallback.baseUrl}${infoPath}`, fallback.headers),
    ]);
  }

  const attrs = tokenRes?.data?.attributes;
  if (!attrs) {
    return await checkViaDexScreenerFallback(resolvedMint);
  }

  const infoAttrs = infoRes?.data?.attributes;
  const rawPools = (tokenRes?.included ?? []).filter(
    (item) => item.attributes?.reserve_in_usd !== undefined
  );

  const pools: CheckedPoolInfo[] = rawPools
    .map((p) => ({
      name: p.attributes?.name ?? `${attrs.symbol ?? "TOKEN"} / SOL`,
      dex: formatDexName(p.relationships?.dex?.data?.id),
      address: p.attributes?.address ?? "",
      liquidityUsd: Number(p.attributes?.reserve_in_usd ?? 0),
      volume24hUsd: Number(p.attributes?.volume_usd?.h24 ?? 0),
      buys24h: Number(p.attributes?.transactions?.h24?.buys ?? 0),
      sells24h: Number(p.attributes?.transactions?.h24?.sells ?? 0),
      ageDays: daysSince(p.attributes?.pool_created_at),
    }))
    .sort((a, b) => b.liquidityUsd - a.liquidityUsd)
    .slice(0, 6);

  const totalLiquidityUsd =
    Number(attrs.total_reserve_in_usd ?? 0) ||
    pools.reduce((sum, p) => sum + p.liquidityUsd, 0);
  const volume24hUsd =
    Number(attrs.volume_usd?.h24 ?? 0) ||
    pools.reduce((sum, p) => sum + p.volume24hUsd, 0);
  const buys24h = pools.reduce((sum, p) => sum + p.buys24h, 0);
  const sells24h = pools.reduce((sum, p) => sum + p.sells24h, 0);
  const change24hPct = Number(
    rawPools[0]?.attributes?.price_change_percentage?.h24 ?? 0
  );
  const ages = pools
    .map((p) => p.ageDays)
    .filter((d): d is number => d !== null);
  const oldestPoolAgeDays = ages.length > 0 ? Math.max(...ages) : null;
  const gtScore =
    typeof infoAttrs?.gt_score === "number"
      ? Math.round(infoAttrs.gt_score)
      : null;

  const symbol = (infoAttrs?.symbol ?? attrs.symbol ?? "TOKEN").toUpperCase();

  return {
    query,
    token: {
      address: attrs.address ?? resolvedMint,
      name: infoAttrs?.name ?? attrs.name ?? "Unknown Token",
      symbol,
      imageUrl: infoAttrs?.image_url ?? attrs.image_url ?? null,
      priceUsd: Number(attrs.price_usd ?? 0),
      change24hPct: Number.isFinite(change24hPct) ? change24hPct : 0,
      fdvUsd: attrs.fdv_usd ? Number(attrs.fdv_usd) : null,
      marketCapUsd: attrs.market_cap_usd ? Number(attrs.market_cap_usd) : null,
      volume24hUsd,
      totalLiquidityUsd,
      gtScore,
      description: infoAttrs?.description ?? null,
      websites: Array.isArray(infoAttrs?.websites)
        ? infoAttrs.websites.slice(0, 2)
        : [],
    },
    scorecard: buildScorecard({
      symbol,
      totalLiquidityUsd,
      poolsCount: pools.length,
      oldestPoolAgeDays,
      buys24h,
      sells24h,
      gtScore,
    }),
    pools,
    matches,
    dataSource: activeSource,
    checkedAt: new Date().toISOString(),
  };
}

export async function getSolanaTokenPrices(
  mints: string[],
  envOverride?: CoinGeckoEnv
): Promise<Record<string, { priceUsd: number; symbol?: string; name?: string }>> {
  const validMints = mints
    .map((m) => m.trim())
    .filter((m) => SOLANA_MINT_RE.test(m))
    .slice(0, 20);
  if (validMints.length === 0) return {};

  const primary = getOnchainBase(envOverride);
  const path = `/networks/solana/tokens/multi/${validMints.join(",")}`;

  interface MultiTokenRes {
    data?: Array<{
      attributes?: {
        address?: string;
        price_usd?: string | null;
        symbol?: string;
        name?: string;
      };
    }>;
  }

  let res = await fetchJson<MultiTokenRes>(
    `${primary.baseUrl}${path}`,
    primary.headers
  );

  if (!res?.data?.length && primary.source === "coingecko-onchain-pro") {
    res = await fetchJson<MultiTokenRes>(
      `https://api.geckoterminal.com/api/v2${path}`,
      { accept: "application/json;version=20230302" }
    );
  }

  const prices: Record<
    string,
    { priceUsd: number; symbol?: string; name?: string }
  > = {};
  for (const item of res?.data ?? []) {
    const addr = item.attributes?.address;
    const price = Number(item.attributes?.price_usd ?? 0);
    if (addr && price > 0) {
      prices[addr] = {
        priceUsd: price,
        symbol: item.attributes?.symbol?.toUpperCase(),
        name: item.attributes?.name,
      };
    }
  }
  return prices;
}

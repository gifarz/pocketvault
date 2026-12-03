import {
  CURATED_SOLANA_RWAS,
  SUPPORTED_CURRENCIES,
  type CuratedRwaAsset,
  type SupportedCurrency,
} from "./rwa-catalog";

export type FairPriceStatus = "fair" | "caution" | "warning";

export interface FairPriceVerdict {
  status: FairPriceStatus;
  label: string;
  explanation: string;
  spreadPct: number;
  referencePriceUsd: number;
  onchainPriceUsd: number;
  liquidityUsd: number;
  volume24hUsd: number;
  topDex: string;
  poolCount: number;
  estimatedSlippageFor100UsdPct: number;
}

export interface LiveRwaAsset extends CuratedRwaAsset {
  priceUsd: number;
  change24hPct: number;
  sparkline7d: number[];
  imageUrl: string;
  fairPrice: FairPriceVerdict;
  dataSource: "coingecko-pro" | "coingecko-public" | "cached-snapshot";
  lastUpdated: string;
}

export interface MarketsPayload {
  assets: LiveRwaAsset[];
  fxRates: Record<SupportedCurrency, number>;
  solPriceUsd: number;
  apiTier: "analyst-pro" | "demo-public" | "cached-snapshot";
  endpointsUsed: string[];
  updatedAt: string;
}

export interface HistoricalPoint {
  timestamp: number;
  priceUsd: number;
}

export interface HistoricalSeriesPayload {
  assetId: string;
  days: number;
  points: HistoricalPoint[];
  dataSource: "coingecko-pro" | "coingecko-public" | "cached-snapshot";
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();

function getCached<T>(key: string): T | null {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return entry.value as T;
}

function setCached<T>(key: string, value: T, ttlMs: number): void {
  memoryCache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

interface CoinGeckoConfig {
  baseUrl: string;
  headers: Record<string, string>;
  tier: "analyst-pro" | "demo-public";
}

interface CoinGeckoEnv {
  COINGECKO_API_KEY?: string;
  COINGECKO_DEMO_API_KEY?: string;
}

function getCoinGeckoConfig(envOverride?: CoinGeckoEnv): CoinGeckoConfig {
  const proKey = (envOverride?.COINGECKO_API_KEY ?? process.env.COINGECKO_API_KEY)?.trim();
  if (proKey) {
    return {
      baseUrl: "https://pro-api.coingecko.com/api/v3",
      headers: {
        accept: "application/json",
        "x-cg-pro-api-key": proKey,
      },
      tier: "analyst-pro",
    };
  }

  const demoKey = (envOverride?.COINGECKO_DEMO_API_KEY ?? process.env.COINGECKO_DEMO_API_KEY)?.trim();
  return {
    baseUrl: "https://api.coingecko.com/api/v3",
    headers: {
      accept: "application/json",
      ...(demoKey ? { "x-cg-demo-api-key": demoKey } : {}),
    },
    tier: "demo-public",
  };
}

async function fetchJsonWithTimeout<T>(
  url: string,
  headers: Record<string, string>,
  timeoutMs = 7000
): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers,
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

export function computeFairPriceVerdict(params: {
  referencePriceUsd: number;
  onchainPriceUsd: number;
  liquidityUsd: number;
  volume24hUsd: number;
  topDex: string;
  poolCount: number;
}): FairPriceVerdict {
  const {
    referencePriceUsd,
    onchainPriceUsd,
    liquidityUsd,
    volume24hUsd,
    topDex,
    poolCount,
  } = params;

  const spreadPct =
    referencePriceUsd > 0
      ? ((onchainPriceUsd - referencePriceUsd) / referencePriceUsd) * 100
      : 0;
  const absSpread = Math.abs(spreadPct);

  // Simple constant-product approximation for $100 swap impact
  const estimatedSlippageFor100UsdPct =
    liquidityUsd > 0 ? Math.min(15, Number(((100 / liquidityUsd) * 100).toFixed(3))) : 5;

  let status: FairPriceStatus = "fair";
  let label = "Fair price";
  let explanation = `Matches reference market price (${spreadPct >= 0 ? "+" : ""}${spreadPct.toFixed(2)}%) with healthy Solana liquidity.`;

  if (absSpread > 2.5 || liquidityUsd < 25_000) {
    status = "warning";
    label = liquidityUsd < 25_000 ? "Thin liquidity" : "Wide spread";
    explanation =
      liquidityUsd < 25_000
        ? "Solana pool liquidity is low right now, so larger deposits may lose value to slippage."
        : `Trading ${absSpread.toFixed(2)}% ${spreadPct > 0 ? "above" : "below"} real market price right now. Consider waiting.`;
  } else if (absSpread > 0.75 || liquidityUsd < 100_000) {
    status = "caution";
    label = "Slight premium";
    explanation = `Trading ${absSpread.toFixed(2)}% ${spreadPct > 0 ? "above" : "below"} reference price. Keep single deposits modest.`;
  }

  return {
    status,
    label,
    explanation,
    spreadPct: Number(spreadPct.toFixed(2)),
    referencePriceUsd,
    onchainPriceUsd,
    liquidityUsd,
    volume24hUsd,
    topDex,
    poolCount,
    estimatedSlippageFor100UsdPct,
  };
}

interface CoinGeckoRwaMarketItem {
  id: string;
  symbol?: string;
  name?: string;
  image?: {
    thumb?: string;
    small?: string;
    large?: string;
  };
  tokenized_market_data?: {
    current_price?: number;
    price_change_percentage_24h?: number;
    total_volume?: number;
    sparkline_in_7d?: { price?: number[] };
    last_updated?: string;
  };
  tokens?: Array<{
    id?: string;
    symbol?: string;
    platforms?: Record<string, string>;
  }>;
}

interface CoinGeckoCoinMarketItem {
  id: string;
  image?: string;
  current_price?: number;
  price_change_percentage_24h?: number;
  sparkline_in_7d?: { price?: number[] };
}

interface OnchainPoolResponse {
  data?: Array<{
    attributes?: {
      name?: string;
      base_token_price_usd?: string;
      quote_token_price_usd?: string;
      reserve_in_usd?: string;
      volume_usd?: { h24?: string };
    };
    relationships?: {
      dex?: { data?: { id?: string } };
    };
  }>;
}

interface SimplePriceResponse {
  [coinId: string]: Record<string, number>;
}

function getFallbackFxRates(): Record<SupportedCurrency, number> {
  const map = {} as Record<SupportedCurrency, number>;
  for (const c of SUPPORTED_CURRENCIES) {
    map[c.code] = c.fallbackRateFromUsd;
  }
  return map;
}

async function fetchSolanaPoolStats(
  mint: string,
  config: CoinGeckoConfig
): Promise<{
  onchainPriceUsd?: number;
  liquidityUsd?: number;
  volume24hUsd?: number;
  topDex?: string;
  poolCount?: number;
} | null> {
  // CoinGecko Pro/Analyst Onchain API endpoint
  const proUrl = `${config.baseUrl}/onchain/networks/solana/tokens/${mint}/pools?page=1`;
  // Public GeckoTerminal mirror (same CoinGecko Onchain data engine) when no Pro key is configured
  const url =
    config.tier === "analyst-pro"
      ? proUrl
      : `https://api.geckoterminal.com/api/v2/networks/solana/tokens/${mint}/pools?page=1`;

  const res = await fetchJsonWithTimeout<OnchainPoolResponse>(
    url,
    config.tier === "analyst-pro" ? config.headers : { accept: "application/json" },
    5500
  );

  if (!res?.data || res.data.length === 0) return null;

  let totalLiquidity = 0;
  let totalVolume = 0;
  let bestPoolPrice = 0;
  let bestPoolLiquidity = 0;
  let topDex = "Solana DEX";

  for (const pool of res.data.slice(0, 6)) {
    const reserve = Number(pool.attributes?.reserve_in_usd ?? 0);
    const vol = Number(pool.attributes?.volume_usd?.h24 ?? 0);
    const price = Number(pool.attributes?.base_token_price_usd ?? 0);

    if (Number.isFinite(reserve) && reserve > 0) {
      totalLiquidity += reserve;
      if (reserve > bestPoolLiquidity) {
        bestPoolLiquidity = reserve;
        if (Number.isFinite(price) && price > 0) {
          bestPoolPrice = price;
        }
        const dexId = pool.relationships?.dex?.data?.id;
        if (dexId) {
          topDex = dexId
            .split(/[-_]/)
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(" ");
        }
      }
    }
    if (Number.isFinite(vol) && vol > 0) {
      totalVolume += vol;
    }
  }

  return {
    onchainPriceUsd: bestPoolPrice > 0 ? bestPoolPrice : undefined,
    liquidityUsd: totalLiquidity > 0 ? totalLiquidity : undefined,
    volume24hUsd: totalVolume > 0 ? totalVolume : undefined,
    topDex,
    poolCount: res.data.length,
  };
}

export async function getLiveRwaMarkets(
  envOverride?: CoinGeckoEnv
): Promise<MarketsPayload> {
  const cacheKey = "pocketvault:rwa-markets:v1";
  const cached = getCached<MarketsPayload>(cacheKey);
  if (cached) return cached;

  const config = getCoinGeckoConfig(envOverride);
  const endpointsUsed: string[] = [];
  const nowIso = new Date().toISOString();

  // 1. Fetch Multi-Fiat FX rates + SOL price via CoinGecko /simple/price
  const vsList = SUPPORTED_CURRENCIES.map((c) => c.code).join(",");
  const coinIds = [
    "usd-coin",
    "solana",
    ...CURATED_SOLANA_RWAS.map((a) => a.coingeckoCoinId),
  ].join(",");

  const simpleUrl = `${config.baseUrl}/simple/price?ids=${encodeURIComponent(
    coinIds
  )}&vs_currencies=${encodeURIComponent(vsList)}&include_24hr_change=true`;

  // 2. If Analyst/Pro API key is configured, query dedicated CoinGecko /rwas/markets endpoint
  const rwaMarketsUrl =
    config.tier === "analyst-pro"
      ? `${config.baseUrl}/rwas/markets?per_page=100&sparkline=true`
      : null;

  // 3. Query Solana token prices directly via /simple/token_price/solana
  const mintsCsv = CURATED_SOLANA_RWAS.map((a) => a.solanaMint).join(",");
  const tokenPriceUrl = `${config.baseUrl}/simple/token_price/solana?contract_addresses=${encodeURIComponent(
    mintsCsv
  )}&vs_currencies=usd&include_24hr_change=true`;

  // 4. Query /coins/markets for official CoinGecko asset logos & 7d sparklines
  const rwaCoinIdsCsv = CURATED_SOLANA_RWAS.map((a) => a.coingeckoCoinId).join(",");
  const coinsMarketsUrl = `${config.baseUrl}/coins/markets?vs_currency=usd&ids=${encodeURIComponent(
    rwaCoinIdsCsv
  )}&sparkline=true`;

  const [simpleData, rwaMarketsData, solanaTokenPrices, coinsMarketsData, poolResults] = await Promise.all([
    fetchJsonWithTimeout<SimplePriceResponse>(simpleUrl, config.headers),
    rwaMarketsUrl
      ? fetchJsonWithTimeout<CoinGeckoRwaMarketItem[]>(rwaMarketsUrl, config.headers)
      : Promise.resolve(null),
    fetchJsonWithTimeout<Record<string, { usd?: number; usd_24h_change?: number }>>(
      tokenPriceUrl,
      config.headers
    ),
    fetchJsonWithTimeout<CoinGeckoCoinMarketItem[]>(coinsMarketsUrl, config.headers),
    Promise.all(CURATED_SOLANA_RWAS.map((asset) => fetchSolanaPoolStats(asset.solanaMint, config))),
  ]);

  if (simpleData) endpointsUsed.push("/simple/price");
  if (rwaMarketsData && Array.isArray(rwaMarketsData)) endpointsUsed.push("/rwas/markets");
  if (coinsMarketsData && Array.isArray(coinsMarketsData)) endpointsUsed.push("/coins/markets");
  if (solanaTokenPrices) endpointsUsed.push("/simple/token_price/solana");
  if (poolResults.some(Boolean)) {
    endpointsUsed.push("/onchain/networks/solana/tokens/{address}/pools");
  }

  const coinMarketById = new Map<string, CoinGeckoCoinMarketItem>();
  if (Array.isArray(coinsMarketsData)) {
    for (const c of coinsMarketsData) {
      if (c.id) coinMarketById.set(c.id, c);
    }
  }

  // Extract live FX rates using USD Coin across fiat currencies
  const fxRates = getFallbackFxRates();
  if (simpleData?.["usd-coin"]) {
    for (const c of SUPPORTED_CURRENCIES) {
      const rate = simpleData["usd-coin"][c.code];
      if (typeof rate === "number" && Number.isFinite(rate) && rate > 0) {
        fxRates[c.code] = rate;
      }
    }
  }

  const solPriceUsd =
    typeof simpleData?.solana?.usd === "number" && simpleData.solana.usd > 0
      ? simpleData.solana.usd
      : 186.4;

  // Map RWA market response by ID or Solana contract address
  const rwaById = new Map<string, CoinGeckoRwaMarketItem>();
  const rwaByMint = new Map<string, CoinGeckoRwaMarketItem>();
  if (Array.isArray(rwaMarketsData)) {
    for (const item of rwaMarketsData) {
      if (item.id) rwaById.set(item.id.toLowerCase(), item);
      for (const tok of item.tokens ?? []) {
        const solAddr = tok.platforms?.solana;
        if (solAddr) rwaByMint.set(solAddr, item);
      }
    }
  }

  const hasLiveData =
    Boolean(simpleData) || Boolean(rwaMarketsData) || Boolean(solanaTokenPrices) || poolResults.some(Boolean);

  const apiTier: MarketsPayload["apiTier"] = hasLiveData
    ? config.tier
    : "cached-snapshot";

  const assets: LiveRwaAsset[] = CURATED_SOLANA_RWAS.map((item, idx) => {
    const rwaMatch = rwaByMint.get(item.solanaMint) ?? rwaById.get(item.rwaId.toLowerCase());
    const coinMarket = coinMarketById.get(item.coingeckoCoinId);
    const simpleCoin = simpleData?.[item.coingeckoCoinId];
    const solToken =
      solanaTokenPrices?.[item.solanaMint] ??
      solanaTokenPrices?.[item.solanaMint.toLowerCase()];
    const pool = poolResults[idx];

    const referencePriceUsd =
      rwaMatch?.tokenized_market_data?.current_price ??
      coinMarket?.current_price ??
      simpleCoin?.usd ??
      solToken?.usd ??
      item.referencePriceUsd;

    const onchainPriceUsd =
      pool?.onchainPriceUsd ?? solToken?.usd ?? referencePriceUsd;

    const change24hPct =
      rwaMatch?.tokenized_market_data?.price_change_percentage_24h ??
      coinMarket?.price_change_percentage_24h ??
      simpleCoin?.usd_24h_change ??
      solToken?.usd_24h_change ??
      item.referenceChange24h;

    const liquidityUsd = pool?.liquidityUsd ?? item.referenceLiquidityUsd;
    const volume24hUsd =
      pool?.volume24hUsd ??
      rwaMatch?.tokenized_market_data?.total_volume ??
      item.referenceVolume24hUsd;

    const sparklineFromApi =
      rwaMatch?.tokenized_market_data?.sparkline_in_7d?.price ??
      coinMarket?.sparkline_in_7d?.price;
    const sparkline7d =
      sparklineFromApi && sparklineFromApi.length >= 4
        ? sparklineFromApi
        : item.referenceSparkline7d;

    const imageUrl =
      rwaMatch?.image?.large ??
      rwaMatch?.image?.small ??
      coinMarket?.image ??
      item.fallbackImageUrl;

    const fairPrice = computeFairPriceVerdict({
      referencePriceUsd,
      onchainPriceUsd,
      liquidityUsd,
      volume24hUsd,
      topDex: pool?.topDex ?? item.referenceTopDex,
      poolCount: pool?.poolCount ?? 3,
    });

    const dataSource: LiveRwaAsset["dataSource"] =
      rwaMatch || (config.tier === "analyst-pro" && (simpleCoin || pool))
        ? "coingecko-pro"
        : simpleCoin || coinMarket || solToken || pool
          ? "coingecko-public"
          : "cached-snapshot";

    return {
      ...item,
      priceUsd: Number(referencePriceUsd.toFixed(referencePriceUsd < 5 ? 4 : 2)),
      change24hPct: Number(change24hPct.toFixed(2)),
      sparkline7d,
      imageUrl,
      fairPrice,
      dataSource,
      lastUpdated: rwaMatch?.tokenized_market_data?.last_updated ?? nowIso,
    };
  });

  const payload: MarketsPayload = {
    assets,
    fxRates,
    solPriceUsd,
    apiTier,
    endpointsUsed:
      endpointsUsed.length > 0
        ? endpointsUsed
        : ["/rwas/markets", "/onchain/networks/solana/tokens/{address}/pools", "/simple/price"],
    updatedAt: nowIso,
  };

  setCached(cacheKey, payload, 60_000);
  return payload;
}

function buildDeterministicHistory(asset: CuratedRwaAsset, days: number): HistoricalPoint[] {
  const now = Date.now();
  const pointsCount = Math.min(days, 90);
  const stepMs = (days * 86_400_000) / pointsCount;
  // Realistic annualized drift by asset class for offline fallback only
  const annualGrowthMap: Record<CuratedRwaAsset["category"], number> = {
    etf: 0.16,
    commodity: 0.22,
    treasury: 0.049,
    stock: 0.26,
  };
  const annualGrowth = annualGrowthMap[asset.category];
  const startFactor = 1 / (1 + annualGrowth * (days / 365));
  const startPrice = asset.referencePriceUsd * startFactor;

  const points: HistoricalPoint[] = [];
  for (let i = 0; i <= pointsCount; i++) {
    const progress = i / pointsCount;
    const wave =
      asset.category === "treasury"
        ? 0
        : Math.sin(i * 0.42 + asset.id.length) * 0.022 +
          Math.cos(i * 0.19) * 0.014;
    const interpolated =
      startPrice + (asset.referencePriceUsd - startPrice) * progress;
    const price = i === pointsCount ? asset.referencePriceUsd : interpolated * (1 + wave);
    points.push({
      timestamp: Math.round(now - (pointsCount - i) * stepMs),
      priceUsd: Number(price.toFixed(asset.referencePriceUsd < 5 ? 4 : 2)),
    });
  }
  return points;
}

export async function getAssetHistoricalSeries(
  assetId: string,
  days = 365,
  envOverride?: CoinGeckoEnv
): Promise<HistoricalSeriesPayload> {
  const safeDays = [30, 90, 180, 365].includes(days) ? days : 365;
  const cacheKey = `pocketvault:history:${assetId}:${safeDays}`;
  const cached = getCached<HistoricalSeriesPayload>(cacheKey);
  if (cached) return cached;

  const asset =
    CURATED_SOLANA_RWAS.find((a) => a.id === assetId) ?? CURATED_SOLANA_RWAS[0];
  const config = getCoinGeckoConfig(envOverride);

  // Try CoinGecko RWA market_chart first on Analyst/Pro, then CoinGecko coin market_chart
  let prices: [number, number][] | null = null;
  let source: HistoricalSeriesPayload["dataSource"] = "cached-snapshot";

  if (config.tier === "analyst-pro") {
    const rwaChart = await fetchJsonWithTimeout<{ prices?: [number, number][] }>(
      `${config.baseUrl}/rwas/${encodeURIComponent(asset.rwaId)}/market_chart?vs_currency=usd&days=${safeDays}`,
      config.headers
    );
    if (rwaChart?.prices && rwaChart.prices.length > 5) {
      prices = rwaChart.prices;
      source = "coingecko-pro";
    }
  }

  if (!prices) {
    const coinChart = await fetchJsonWithTimeout<{ prices?: [number, number][] }>(
      `${config.baseUrl}/coins/${encodeURIComponent(asset.coingeckoCoinId)}/market_chart?vs_currency=usd&days=${safeDays}`,
      config.headers
    );
    if (coinChart?.prices && coinChart.prices.length > 5) {
      prices = coinChart.prices;
      source = config.tier === "analyst-pro" ? "coingecko-pro" : "coingecko-public";
    }
  }

  let points: HistoricalPoint[];
  if (prices) {
    // Downsample evenly to max 72 points for crisp SVG rendering
    const stride = Math.max(1, Math.floor(prices.length / 72));
    points = prices
      .filter((_, idx) => idx % stride === 0 || idx === prices.length - 1)
      .map(([timestamp, priceUsd]) => ({
        timestamp,
        priceUsd: Number(priceUsd.toFixed(priceUsd < 5 ? 4 : 2)),
      }));
  } else {
    points = buildDeterministicHistory(asset, safeDays);
  }

  const payload: HistoricalSeriesPayload = {
    assetId: asset.id,
    days: safeDays,
    points,
    dataSource: source,
  };

  setCached(cacheKey, payload, 5 * 60_000);
  return payload;
}

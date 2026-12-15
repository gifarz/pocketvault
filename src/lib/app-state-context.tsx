"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { LiveRwaAsset, MarketsPayload } from "@/lib/coingecko";
import {
  SUPPORTED_CURRENCIES,
  type CurrencyConfig,
  type SupportedCurrency,
} from "@/lib/rwa-catalog";
import {
  loadGoals,
  loadPriceAlerts,
  loadSimulatedPositions,
  saveGoals,
  savePriceAlerts,
  saveSimulatedPositions,
  type PriceWatchAlert,
  type SavingsGoal,
  type SimulatedPosition,
} from "@/lib/vault-storage";

const CURRENCY_STORAGE_KEY = "pocketvault:currency:v1";

interface AppStateContextValue {
  data: MarketsPayload;
  refreshing: boolean;
  refreshMarkets: () => Promise<void>;
  currencyCode: SupportedCurrency;
  setCurrencyCode: (code: SupportedCurrency) => void;
  currency: CurrencyConfig;
  fxRate: number;
  goals: SavingsGoal[];
  addGoal: (goal: SavingsGoal) => void;
  removeGoal: (goalId: string) => void;
  practicePositions: SimulatedPosition[];
  addPracticeDeposit: (
    assetId: string,
    amountUsd: number,
    tokens: number
  ) => void;
  clearPractice: () => void;
  priceAlerts: PriceWatchAlert[];
  addPriceAlert: (alert: PriceWatchAlert) => void;
  removePriceAlert: (alertId: string) => void;
  activeAsset: LiveRwaAsset | null;
  setActiveAsset: (asset: LiveRwaAsset | null) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

interface AppStateProviderProps {
  initialData: MarketsPayload;
  children: ReactNode;
}

export function AppStateProvider({
  initialData,
  children,
}: AppStateProviderProps) {
  const [data, setData] = useState<MarketsPayload>(initialData);
  const [refreshing, setRefreshing] = useState(false);
  const [currencyCode, setCurrencyCodeState] =
    useState<SupportedCurrency>("usd");
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [practicePositions, setPracticePositions] = useState<
    SimulatedPosition[]
  >([]);
  const [priceAlerts, setPriceAlerts] = useState<PriceWatchAlert[]>([]);
  const [activeAsset, setActiveAsset] = useState<LiveRwaAsset | null>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setGoals(loadGoals());
      setPracticePositions(loadSimulatedPositions());
      setPriceAlerts(loadPriceAlerts());

      try {
        const savedCurrency = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
        if (
          savedCurrency &&
          SUPPORTED_CURRENCIES.some((c) => c.code === savedCurrency)
        ) {
          setCurrencyCodeState(savedCurrency as SupportedCurrency);
        }
      } catch {
        // Ignore storage errors
      }
    });

    // Hydrate freshest live CoinGecko data from edge API on mount
    fetch("/api/markets")
      .then((res) => (res.ok ? res.json() : null))
      .then((fresh: MarketsPayload | null) => {
        if (active && fresh?.assets?.length) {
          setData(fresh);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const setCurrencyCode = useCallback((code: SupportedCurrency) => {
    setCurrencyCodeState(code);
    try {
      window.localStorage.setItem(CURRENCY_STORAGE_KEY, code);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const refreshMarkets = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/markets", { cache: "no-store" });
      if (res.ok) {
        const next: MarketsPayload = await res.json();
        setData(next);
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  const addGoal = useCallback((goal: SavingsGoal) => {
    setGoals((prev) => {
      const next = [goal, ...prev];
      saveGoals(next);
      return next;
    });
  }, []);

  const removeGoal = useCallback((goalId: string) => {
    setGoals((prev) => {
      const next = prev.filter((g) => g.id !== goalId);
      saveGoals(next);
      return next;
    });
  }, []);

  const addPracticeDeposit = useCallback(
    (assetId: string, amountUsd: number, tokens: number) => {
      setPracticePositions((prev) => {
        const existing = prev.find((p) => p.assetId === assetId);
        const next = existing
          ? prev.map((p) =>
              p.assetId === assetId
                ? {
                    ...p,
                    tokens: p.tokens + tokens,
                    totalDepositedUsd: p.totalDepositedUsd + amountUsd,
                    lastUpdated: new Date().toISOString(),
                  }
                : p
            )
          : [
              ...prev,
              {
                assetId,
                tokens,
                totalDepositedUsd: amountUsd,
                lastUpdated: new Date().toISOString(),
              },
            ];
        saveSimulatedPositions(next);
        return next;
      });
    },
    []
  );

  const clearPractice = useCallback(() => {
    setPracticePositions([]);
    saveSimulatedPositions([]);
  }, []);

  const addPriceAlert = useCallback((alert: PriceWatchAlert) => {
    setPriceAlerts((prev) => {
      const next = [alert, ...prev];
      savePriceAlerts(next);
      return next;
    });
  }, []);

  const removePriceAlert = useCallback((alertId: string) => {
    setPriceAlerts((prev) => {
      const next = prev.filter((a) => a.id !== alertId);
      savePriceAlerts(next);
      return next;
    });
  }, []);

  const currency = useMemo(
    () =>
      SUPPORTED_CURRENCIES.find((c) => c.code === currencyCode) ??
      SUPPORTED_CURRENCIES[0],
    [currencyCode]
  );

  const fxRate = data.fxRates[currency.code] ?? currency.fallbackRateFromUsd;

  const value = useMemo<AppStateContextValue>(
    () => ({
      data,
      refreshing,
      refreshMarkets,
      currencyCode,
      setCurrencyCode,
      currency,
      fxRate,
      goals,
      addGoal,
      removeGoal,
      practicePositions,
      addPracticeDeposit,
      clearPractice,
      priceAlerts,
      addPriceAlert,
      removePriceAlert,
      activeAsset,
      setActiveAsset,
    }),
    [
      data,
      refreshing,
      refreshMarkets,
      currencyCode,
      setCurrencyCode,
      currency,
      fxRate,
      goals,
      addGoal,
      removeGoal,
      practicePositions,
      addPracticeDeposit,
      clearPractice,
      priceAlerts,
      addPriceAlert,
      removePriceAlert,
      activeAsset,
    ]
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used inside AppStateProvider");
  }
  return ctx;
}

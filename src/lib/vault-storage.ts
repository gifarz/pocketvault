export interface SavingsGoal {
  id: string;
  title: string;
  assetId: string;
  weeklyUsd: number;
  targetUsd: number;
  createdAt: string;
}

export interface SimulatedPosition {
  assetId: string;
  tokens: number;
  totalDepositedUsd: number;
  lastUpdated: string;
}

export interface PriceWatchAlert {
  id: string;
  assetId: string;
  targetPriceUsd: number;
  requireFairPrice: boolean;
  createdAt: string;
}

const GOALS_KEY = "pocketvault:goals:v1";
const SIM_KEY = "pocketvault:sim-positions:v1";
const ALERTS_KEY = "pocketvault:price-alerts:v1";

export const DEFAULT_GOALS: SavingsGoal[] = [
  {
    id: "goal-gold-emergency",
    title: "Gold inflation shield",
    assetId: "gold",
    weeklyUsd: 25,
    targetUsd: 500,
    createdAt: "2026-11-18T09:00:00.000Z",
  },
  {
    id: "goal-sp500-future",
    title: "Long term S&P 500",
    assetId: "sp500",
    weeklyUsd: 40,
    targetUsd: 1000,
    createdAt: "2026-11-24T14:30:00.000Z",
  },
];

export function loadGoals(): SavingsGoal[] {
  if (typeof window === "undefined") return DEFAULT_GOALS;
  try {
    const raw = window.localStorage.getItem(GOALS_KEY);
    if (!raw) return DEFAULT_GOALS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_GOALS;
  } catch {
    return DEFAULT_GOALS;
  }
}

export function saveGoals(goals: SavingsGoal[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSimulatedPositions(): SimulatedPosition[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SIM_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSimulatedPositions(positions: SimulatedPosition[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SIM_KEY, JSON.stringify(positions));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPriceAlerts(): PriceWatchAlert[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ALERTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePriceAlerts(alerts: PriceWatchAlert[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
  } catch {
    // Ignore storage quota errors
  }
}

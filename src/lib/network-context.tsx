"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type SolanaNetwork = "mainnet-beta" | "devnet";

interface NetworkContextValue {
  network: SolanaNetwork;
  setNetwork: (network: SolanaNetwork) => void;
  rpcEndpoint: string;
  isDevnet: boolean;
  solscanClusterQuery: string;
}

const STORAGE_KEY = "pocketvault:solana-network:v1";

const NetworkContext = createContext<NetworkContextValue | null>(null);

export function getRpcForNetwork(network: SolanaNetwork): string {
  if (network === "devnet") {
    return (
      process.env.NEXT_PUBLIC_SOLANA_DEVNET_RPC_URL ||
      "https://api.devnet.solana.com"
    );
  }
  return (
    process.env.NEXT_PUBLIC_SOLANA_RPC_URL ||
    "https://api.mainnet-beta.solana.com"
  );
}

export function NetworkProvider({ children }: { children: ReactNode }) {
  const [network, setNetworkState] = useState<SolanaNetwork>("mainnet-beta");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "devnet" || saved === "mainnet-beta") {
        setNetworkState(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setNetwork = (next: SolanaNetwork) => {
    setNetworkState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const value = useMemo<NetworkContextValue>(
    () => ({
      network,
      setNetwork,
      rpcEndpoint: getRpcForNetwork(network),
      isDevnet: network === "devnet",
      solscanClusterQuery: network === "devnet" ? "?cluster=devnet" : "",
    }),
    [network]
  );

  return (
    <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>
  );
}

export function useSolanaNetwork(): NetworkContextValue {
  const ctx = useContext(NetworkContext);
  if (!ctx) {
    throw new Error("useSolanaNetwork must be used inside NetworkProvider");
  }
  return ctx;
}

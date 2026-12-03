"use client";

import { useMemo, type ReactNode } from "react";
import {
  ConnectionProvider,
  WalletProvider,
} from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { NetworkProvider, useSolanaNetwork } from "@/lib/network-context";

import "@solana/wallet-adapter-react-ui/styles.css";

function InnerSolanaProvider({ children }: { children: ReactNode }) {
  const { rpcEndpoint } = useSolanaNetwork();
  // Solana Wallet Standard automatically discovers Phantom, Solflare, Backpack, and other installed wallets.
  const wallets = useMemo(() => [], []);

  return (
    <ConnectionProvider endpoint={rpcEndpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>{children}</WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

export function SolanaProvider({ children }: { children: ReactNode }) {
  return (
    <NetworkProvider>
      <InnerSolanaProvider>{children}</InnerSolanaProvider>
    </NetworkProvider>
  );
}

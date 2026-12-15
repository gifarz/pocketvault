"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import { Globe, List, Sparkle, X } from "@phosphor-icons/react";
import {
  SUPPORTED_CURRENCIES,
  type SupportedCurrency,
} from "@/lib/rwa-catalog";
import { useSolanaNetwork } from "@/lib/network-context";
import { useAppState } from "@/lib/app-state-context";
import { PocketVaultLogo } from "./PocketVaultLogo";
import { SaveAssetModal } from "./SaveAssetModal";

const WalletMultiButton = dynamic(
  () =>
    import("@solana/wallet-adapter-react-ui").then(
      (mod) => mod.WalletMultiButton
    ),
  {
    ssr: false,
    loading: () => (
      <span className="inline-flex h-9 items-center rounded-[10px] bg-[#F4EFEA] px-3.5 text-[13px] font-semibold text-[#120D0B]">
        Connect wallet
      </span>
    ),
  }
);

const NAV_ITEMS = [
  { href: "/explore", label: "Explore" },
  { href: "/check", label: "Check Token" },
  { href: "/simulator", label: "Simulator" },
  { href: "/vault", label: "My Vault" },
  { href: "/gift", label: "Gift Blink" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function PocketVaultShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { network, setNetwork } = useSolanaNetwork();
  const {
    data,
    currencyCode,
    setCurrencyCode,
    currency,
    fxRate,
    activeAsset,
    setActiveAsset,
    addPracticeDeposit,
  } = useAppState();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const next = window.scrollY > 80;
        setScrolled((prev) => (prev === next ? prev : next));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const isRouteActive = (href: string) =>
    pathname === href || pathname?.startsWith(`${href}/`);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#0D0A09] text-white">
        {/* Top Redshift Scroll Progress Hairline */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress }}
          className="fixed top-0 inset-x-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#C88D5C] via-[#FF3B22] to-[#FF6B4A]"
        />

        {/* 3-Zone Floating Peakline Redshift Header */}
        <motion.header
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className={`fixed top-3 inset-x-0 z-40 px-4 sm:px-6 ${
            scrolled ? "nav-scrolled" : ""
          }`}
        >
          <nav
            aria-label="Primary"
            className={`pv-transition mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl transition-[background-color,border-color,box-shadow,padding] duration-500 ${
              scrolled
                ? "border border-[#E2DAD0] bg-[#F4EFEA]/94 px-4 py-2 text-[#120D0B] shadow-[0_12px_36px_rgba(0,0,0,0.34)] backdrop-blur-xl"
                : "border border-transparent bg-transparent px-0 py-0 text-white"
            }`}
          >
            {/* Left: Vault Emblem + Editorial Serif Wordmark */}
            <Link
              href="/"
              className={`flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B22] ${
                scrolled ? "text-[#120D0B]" : "text-white"
              }`}
            >
              <PocketVaultLogo size={36} />
              <span className="font-display text-2xl tracking-tight">
                PocketVault
              </span>
            </Link>

            {/* Center: Multi-Page Nav Pill with Spring Active Indicator */}
            <div
              className={`pv-transition hidden lg:flex items-center gap-1 rounded-xl px-2 py-1.5 transition-colors duration-500 ${
                scrolled ? "bg-black/5" : "glass-pill"
              }`}
            >
              {NAV_ITEMS.map((item) => {
                const active = isRouteActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative pv-transition rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-300 ${
                      active
                        ? scrolled
                          ? "text-[#F4EFEA]"
                          : "text-[#120D0B]"
                        : scrolled
                          ? "text-[#120D0B]/75 hover:text-[#120D0B]"
                          : "text-[#F4EFEA]/75 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="active-nav-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className={`absolute inset-0 rounded-lg ${
                          scrolled ? "bg-[#120D0B]" : "bg-[#F4EFEA]"
                        }`}
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Right: Network Switcher + Currency + Wallet */}
            <div
              className={`pv-transition flex items-center gap-1.5 rounded-xl p-1.5 transition-colors duration-500 ${
                scrolled ? "bg-black/5" : "glass-pill"
              }`}
            >
              {/* Mainnet / Devnet Switcher */}
              <div
                role="group"
                aria-label="Solana network"
                className={`hidden sm:inline-flex items-center rounded-lg p-0.5 ${
                  scrolled ? "bg-black/8" : "bg-white/8"
                }`}
              >
                {(
                  [
                    { id: "mainnet-beta", label: "Mainnet" },
                    { id: "devnet", label: "Devnet" },
                  ] as const
                ).map((net) => {
                  const active = network === net.id;
                  return (
                    <button
                      key={net.id}
                      type="button"
                      onClick={() => setNetwork(net.id)}
                      className={`pv-transition rounded-md px-2 py-1 caption-4 font-mono transition-colors duration-300 ${
                        active
                          ? scrolled
                            ? "bg-[#120D0B] text-[#F4EFEA]"
                            : "bg-[#F4EFEA] text-[#120D0B]"
                          : scrolled
                            ? "text-[#120D0B]/65 hover:text-[#120D0B]"
                            : "text-[#F4EFEA]/65 hover:text-white"
                      }`}
                    >
                      {net.label}
                    </button>
                  );
                })}
              </div>

              <label htmlFor="currency-picker" className="sr-only">
                Display currency
              </label>
              <div className="relative inline-flex items-center">
                <Globe
                  size={15}
                  className={`pointer-events-none absolute left-2.5 ${
                    scrolled ? "text-[#120D0B]/70" : "text-[#C88D5C]"
                  }`}
                />
                <select
                  id="currency-picker"
                  value={currencyCode}
                  onChange={(e) =>
                    setCurrencyCode(e.target.value as SupportedCurrency)
                  }
                  className={`h-9 rounded-[10px] border border-transparent bg-transparent pl-8 pr-2 caption-3 font-mono focus:outline-none cursor-pointer ${
                    scrolled
                      ? "text-[#120D0B] hover:bg-black/6"
                      : "text-[#F4EFEA] hover:bg-white/8"
                  }`}
                >
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option
                      key={c.code}
                      value={c.code}
                      className="bg-[#16110F] text-white"
                    >
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="hidden sm:block">
                <WalletMultiButton />
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                className={`lg:hidden pv-transition inline-flex h-9 w-9 items-center justify-center rounded-[10px] transition-transform duration-300 active:scale-95 ${
                  scrolled
                    ? "bg-black/8 text-[#120D0B]"
                    : "bg-white/8 text-white"
                }`}
              >
                {mobileMenuOpen ? (
                  <X size={18} weight="bold" />
                ) : (
                  <List size={18} weight="bold" />
                )}
              </button>
            </div>
          </nav>
        </motion.header>

        {/* Full-Height Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="fixed inset-0 z-50 bg-[#0D0A09]/95 backdrop-blur-xl lg:hidden flex flex-col justify-between p-6"
            >
              <div className="flex items-center justify-between">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <PocketVaultLogo size={34} />
                  <span className="font-display text-2xl text-white">
                    PocketVault
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-white"
                >
                  <X size={20} weight="bold" />
                </button>
              </div>

              <div className="flex flex-col gap-5">
                {[{ href: "/", label: "Overview" }, ...NAV_ITEMS].map(
                  (item, idx) => {
                    const active =
                      item.href === "/"
                        ? pathname === "/"
                        : isRouteActive(item.href);
                    return (
                      <motion.div
                        key={item.href}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.4,
                          delay: Math.min(idx * 0.06, 0.3),
                          ease: EASE,
                        }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`heading-3 inline-flex items-center gap-3 ${
                            active ? "text-[#FF6B4A]" : "text-white"
                          }`}
                        >
                          {item.label}
                        </Link>
                      </motion.div>
                    );
                  }
                )}
              </div>

              <div className="space-y-3">
                <div className="inline-flex items-center rounded-xl border border-white/12 bg-white/5 p-1">
                  {(
                    [
                      { id: "mainnet-beta", label: "Mainnet" },
                      { id: "devnet", label: "Devnet" },
                    ] as const
                  ).map((net) => (
                    <button
                      key={net.id}
                      type="button"
                      onClick={() => setNetwork(net.id)}
                      className={`rounded-lg px-3 py-1.5 caption-3 font-mono ${
                        network === net.id
                          ? "bg-[#F4EFEA] text-[#120D0B]"
                          : "text-[#F4EFEA]/65"
                      }`}
                    >
                      {net.label}
                    </button>
                  ))}
                </div>
                <div>
                  <WalletMultiButton />
                </div>
                <p className="caption-4 text-[#F4EFEA]/55">
                  Live RWA pricing powered by CoinGecko API
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Page Content with Subtle Route Entrance Motion */}
        <main id="main-content" className="flex-1">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {children}
          </motion.div>
        </main>

        {/* Footer with Required CoinGecko Attribution */}
        <footer className="border-t border-white/10 bg-[#120D0B] py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2.5">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <PocketVaultLogo size={30} />
                <span className="font-display text-xl text-white">
                  PocketVault
                </span>
              </Link>
              <p className="caption-2 text-[#F4EFEA]/65">
                Data powered by{" "}
                <a
                  href="https://www.coingecko.com/en/api"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#F4EFEA] underline underline-offset-2 hover:text-[#FF6B4A]"
                >
                  CoinGecko API
                </a>{" "}
                (RWA Markets, Solana Onchain Pools, Multi Fiat Simple Price, and
                Historical Market Charts).
              </p>
              <div className="flex flex-wrap items-center gap-2 caption-5 font-mono text-[#F4EFEA]/45">
                <Sparkle size={12} weight="fill" className="text-[#C88D5C]" />
                <span>Endpoints: {data.endpointsUsed.join(" · ")}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 caption-2 text-[#F4EFEA]/65">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
              <Link href="/privacy" className="hover:text-white">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-white">
                Terms
              </Link>
              <a
                href="/actions.json"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                Solana Actions
              </a>
            </div>
          </div>
        </footer>

        {/* Global 1-Tap Save Drawer / Modal */}
        <SaveAssetModal
          asset={activeAsset}
          currency={currency}
          fxRate={fxRate}
          onClose={() => setActiveAsset(null)}
          onPracticeDeposit={addPracticeDeposit}
        />
      </div>
    </MotionConfig>
  );
}

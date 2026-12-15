"use client";

import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import { useAppState } from "@/lib/app-state-context";
import { GoalSimulator } from "./GoalSimulator";

export function SimulatorPageClient() {
  const { data, currency, fxRate, addGoal, goals } = useAppState();

  return (
    <div className="pt-12 sm:pt-16">
      <GoalSimulator
        assets={data.assets}
        currency={currency}
        fxRate={fxRate}
        onAddGoal={addGoal}
      />

      {goals.length > 0 && (
        <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="redshift-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl p-5">
            <p className="body-5 text-[#F4EFEA]/80">
              You have{" "}
              <span className="font-semibold text-white">
                {goals.length} active weekly{" "}
                {goals.length === 1 ? "goal" : "goals"}
              </span>{" "}
              saved in your vault.
            </p>
            <Link
              href="/vault"
              className="pv-transition inline-flex items-center gap-2 rounded-xl bg-[#F4EFEA] px-4 py-2 button-sm text-[#120D0B] hover:bg-white"
            >
              View in My Vault
              <ArrowRight size={15} weight="bold" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

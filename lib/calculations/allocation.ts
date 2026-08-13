import { ASSUMED_ASSET_RETURNS } from "@/lib/constants";
import type { AllocationTarget } from "@/types/finance";

/** Blended expected return of an allocation, weighted by each asset's assumed return. */
export function weightedReturn(
  alloc: Pick<AllocationTarget, "equity" | "debt" | "gold">,
  assumedReturns: { equity: number; debt: number; gold: number } = ASSUMED_ASSET_RETURNS,
): number {
  return (
    (alloc.equity * assumedReturns.equity +
      alloc.debt * assumedReturns.debt +
      alloc.gold * assumedReturns.gold) /
    100
  );
}

/** Coarse risk band derived from equity weight alone. */
export function riskLabel(
  alloc: Pick<AllocationTarget, "equity">,
): "Conservative" | "Balanced" | "Growth" | "Aggressive" {
  if (alloc.equity <= 35) return "Conservative";
  if (alloc.equity <= 65) return "Balanced";
  if (alloc.equity <= 80) return "Growth";
  return "Aggressive";
}

/** Splits a monthly investment amount across an allocation's equity/debt/gold weights. */
export function allocationAmounts(
  alloc: Pick<AllocationTarget, "equity" | "debt" | "gold">,
  monthlyAmount: number,
): { equity: number; debt: number; gold: number } {
  return {
    equity: (alloc.equity / 100) * monthlyAmount,
    debt: (alloc.debt / 100) * monthlyAmount,
    gold: (alloc.gold / 100) * monthlyAmount,
  };
}

/**
 * Adjusts the changed slider to `value` and redistributes the remainder
 * proportionally across the other two sliders so the total stays at 100.
 */
export function clampAllocationTo100(
  changed: "equity" | "debt" | "gold",
  value: number,
  current: AllocationTarget,
): AllocationTarget {
  const clamped = Math.min(100, Math.max(0, value));
  const others = (["equity", "debt", "gold"] as const).filter((k) => k !== changed);
  const remaining = 100 - clamped;
  const othersTotal = others.reduce((sum, key) => sum + current[key], 0);

  const next: AllocationTarget = { ...current, preset: "custom" };
  next[changed] = clamped;

  if (othersTotal <= 0) {
    const share = remaining / others.length;
    others.forEach((key) => {
      next[key] = share;
    });
  } else {
    others.forEach((key) => {
      next[key] = (current[key] / othersTotal) * remaining;
    });
  }

  return next;
}

"use client";

import { useMemo } from "react";
import { TRANSACTIONS } from "@/data/mock";
import { inRange } from "@/lib/domain";
import { useStore } from "@/store";

/** Transactions and alerts inside the global date range. */
export function useRanged() {
  const range = useStore((s) => s.dateRange);
  const alerts = useStore((s) => s.alerts);
  return useMemo(
    () => ({
      transactions: TRANSACTIONS.filter((t) => inRange(t.timestamp, range)),
      alerts: alerts.filter((a) => inRange(a.detectedAt, range)),
    }),
    [range, alerts],
  );
}

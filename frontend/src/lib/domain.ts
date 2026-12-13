import type {
  Case, FraudAlert, Investigation, PatternId, Severity, Transaction, WorkflowStatus,
} from "@/types";
import { DEMO_NOW, PATTERNS } from "@/data/mock/base";

export interface Thresholds {
  critical: number;
  high: number;
  medium: number;
}

export const DEFAULT_THRESHOLDS: Thresholds = { critical: 85, high: 70, medium: 45 };

export const SEVERITIES: Severity[] = ["critical", "high", "medium", "low"];
export const WORKFLOW: WorkflowStatus[] = ["new", "investigating", "escalated", "resolved", "closed"];

export function severityOf(score: number, t: Thresholds = DEFAULT_THRESHOLDS): Severity {
  if (score >= t.critical) return "critical";
  if (score >= t.high) return "high";
  if (score >= t.medium) return "medium";
  return "low";
}

export const isOpen = (status: WorkflowStatus) => status !== "resolved" && status !== "closed";

export interface DateRange {
  preset: "7d" | "30d" | "90d" | "custom";
  from?: string; // yyyy-mm-dd
  to?: string;
}

const PRESET_DAYS = { "7d": 7, "30d": 30, "90d": 90 } as const;

/** Presets count back from the demo clock and stay open-ended, so new local records remain visible. */
export function inRange(iso: string, range: DateRange): boolean {
  if (range.preset === "custom") {
    const day = iso.slice(0, 10);
    return (!range.from || day >= range.from) && (!range.to || day <= range.to);
  }
  return Date.parse(iso) >= Date.parse(DEMO_NOW) - PRESET_DAYS[range.preset] * 86_400_000;
}

export function dailySeries(transactions: Transaction[]) {
  const days = new Map<string, { date: string; total: number; suspicious: number; volume: number }>();
  for (const t of transactions) {
    const date = t.timestamp.slice(0, 10);
    const row = days.get(date) ?? { date, total: 0, suspicious: 0, volume: 0 };
    row.total += 1;
    row.volume += t.amountUsd;
    if (t.status !== "cleared") row.suspicious += 1;
    days.set(date, row);
  }
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export function countBy<T>(items: T[], key: (item: T) => string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const item of items) out[key(item)] = (out[key(item)] ?? 0) + 1;
  return out;
}

/** Builds the analyst view of a case from its alerts, so new cases get one too. */
export function buildInvestigation(
  target: Case,
  alerts: FraudAlert[],
  cases: Case[],
): Investigation {
  const own = alerts
    .filter((a) => target.alertIds.includes(a.id))
    .sort((a, b) => a.detectedAt.localeCompare(b.detectedAt));
  const counts = countBy(own, (a) => a.pattern);
  const pattern = (Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] ??
    "anomaly") as PatternId;
  const profile = PATTERNS[pattern];
  const empty = own.length === 0;

  const timeline = [
    ...own.map((a) => ({
      at: a.detectedAt,
      title: `Alert ${a.id} raised`,
      detail: a.reason,
    })),
    { at: target.createdAt, title: "Case opened", detail: target.title },
    ...target.notes.map((n) => ({ at: n.createdAt, title: "Analyst note", detail: n.text })),
  ].sort((a, b) => a.at.localeCompare(b.at));

  return {
    caseId: target.id,
    pattern,
    riskScore: own.length ? Math.max(...own.map((a) => a.riskScore)) : 0,
    summary: empty
      ? "No alerts are attached yet. Attach alerts to build the analysis."
      : profile.summary,
    confidence: empty ? 0 : profile.confidence,
    patterns: empty ? [] : [profile.label, ...profile.indicators],
    supporting: empty ? [] : profile.supporting,
    contradicting: empty ? [] : profile.contradicting,
    unknowns: empty ? ["No evidence has been collected"] : profile.unknowns,
    nextSteps: empty ? ["Attach related alerts to this case"] : profile.nextSteps,
    timeline,
    relatedCaseIds: cases
      .filter((c) => c.id !== target.id && c.entityIds.some((e) => target.entityIds.includes(e)))
      .map((c) => c.id),
  };
}

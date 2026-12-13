"use client";

import { useState } from "react";
import { BarsChart, ChartPanel, TrendChart } from "@/components/common/charts";
import { FilterSelect, Mono, PageHeader, Panel, RiskScore, SimulatedNote, TextLink } from "@/components/common/ui";
import { SERIES, SEVERITY_COLOR } from "@/config/theme";
import { CLUSTERS, ENTITIES, PATTERNS, REGIONS } from "@/data/mock";
import { useRanged } from "@/hooks/use-ranged";
import { countBy, severityOf } from "@/lib/domain";
import { formatCompactMoney, formatShortDate } from "@/lib/format";
import { edgesOf } from "@/lib/graph";
import { useThresholds } from "@/store";

const one = (key: string, label: string, color: string = SERIES[0]) => [{ key, label, color }];
const HOURS = Array.from({ length: 24 }, (_, h) => h);

export function AnalyticsView() {
  const thresholds = useThresholds();
  const ranged = useRanged();
  const [region, setRegion] = useState("all");
  const [pattern, setPattern] = useState("all");
  const [bucket, setBucket] = useState<string>();

  const transactions = ranged.transactions.filter(
    (t) => (region === "all" || t.region === region) && (pattern === "all" || t.pattern === pattern),
  );

  const scores = Array.from({ length: 10 }, (_, i) => {
    const low = i * 10;
    return {
      bucket: `${low}–${i === 9 ? 100 : low + 9}`,
      count: transactions.filter((t) => Math.min(9, Math.floor(t.riskScore / 10)) === i).length,
    };
  });
  const byPattern = countBy(transactions.filter((t) => t.pattern), (t) => t.pattern!);
  const patterns = Object.entries(byPattern).map(([id, count]) => ({ name: PATTERNS[id as keyof typeof PATTERNS].label, count })).sort((a, b) => b.count - a.count);

  const velocity = HOURS.map((h) => {
    const at = transactions.filter((t) => new Date(t.timestamp).getUTCHours() === h);
    return { hour: `${String(h).padStart(2, "0")}:00`, normal: at.filter((t) => t.status === "cleared").length, suspicious: at.filter((t) => t.status !== "cleared").length };
  });

  const weeks = new Map<string, { week: string; alerts: number; high: number }>();
  for (const t of [...transactions].sort((a, b) => a.timestamp.localeCompare(b.timestamp))) {
    const d = new Date(t.timestamp);
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    const week = formatShortDate(d.toISOString());
    const row = weeks.get(week) ?? { week, alerts: 0, high: 0 };
    if (t.status !== "cleared") row.alerts += 1;
    if (t.riskScore >= thresholds.high) row.high += 1;
    weeks.set(week, row);
  }
  const trend = [...weeks.values()];

  const degrees = countBy(ENTITIES, (e) => {
    const n = edgesOf(e.id).length;
    return n <= 1 ? "0–1" : n <= 3 ? "2–3" : n <= 6 ? "4–6" : n <= 10 ? "7–10" : "11+";
  });
  const connectivity = ["0–1", "2–3", "4–6", "7–10", "11+"].map((b) => ({ links: b, count: degrees[b] ?? 0 }));

  const clusters = Object.entries(CLUSTERS).map(([key, name]) => {
    const members = ENTITIES.filter((e) => e.cluster === key);
    const ids = new Set(members.map((m) => m.id));
    const own = transactions.filter((t) => ids.has(t.senderId) && t.status !== "cleared");
    return {
      name,
      members: members.length,
      links: new Set(members.flatMap((m) => edgesOf(m.id).map((e) => e.id))).size,
      flagged: own.length,
      value: own.reduce((s, t) => s + t.amountUsd, 0),
      risk: Math.round(members.reduce((s, m) => s + m.riskScore, 0) / members.length),
      focus: members[0].id,
    };
  }).sort((a, b) => b.value - a.value);

  const risky = transactions.filter((t) => t.riskScore >= thresholds.high).sort((a, b) => b.riskScore - a.riskScore);
  const byAmount = ([["Under $100", 0, 100], ["$100 to $999", 100, 1000], ["$1k to $4.9k", 1000, 5000], ["$5k and over", 5000, Infinity]] as const).map(([band, lo, hi]) => ({
    band,
    count: risky.filter((t) => t.amountUsd >= lo && t.amountUsd < hi).length,
  }));
  const picked = scores.findIndex((s) => s.bucket === bucket);
  const selected = transactions.filter((t) => Math.min(9, Math.floor(t.riskScore / 10)) === picked);

  const velocitySeries = [{ key: "normal", label: "Cleared", color: SERIES[0] }, { key: "suspicious", label: "Suspicious", color: SERIES[1] }];
  const trendSeries = [{ key: "alerts", label: "Suspicious", color: SERIES[1] }, { key: "high", label: "High risk", color: SERIES[4] }];
  const coloured = scores.map((s, i) => ({ ...s, fill: SEVERITY_COLOR[severityOf(i * 10 + 5, thresholds)] }));

  return (
    <>
      <PageHeader title="Risk analytics" description="Where risk concentrates across scores, patterns, time and networks." actions={<SimulatedNote />} />
      <div className="mb-4 flex flex-wrap gap-3">
        <FilterSelect label="Region" value={region} onChange={setRegion} options={[{ value: "all", label: "All regions" }, ...REGIONS.map((r) => ({ value: r, label: r }))]} />
        <FilterSelect label="Pattern" value={pattern} onChange={setPattern} options={[{ value: "all", label: "All activity" }, ...Object.entries(PATTERNS).map(([value, p]) => ({ value, label: p.label }))]} />
        <span className="self-center text-xs text-muted-foreground">{transactions.length} transactions match</span>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartPanel title="Risk score distribution" description="Select a bar to list its transactions" rows={scores} x={{ key: "bucket", label: "Score" }} series={one("count", "Transactions")}>
          <BarsChart rows={coloured} x="bucket" series={one("count", "Transactions")} onSelect={setBucket} />
        </ChartPanel>
        <ChartPanel title="Fraud pattern distribution" description="Transactions matching each pattern" rows={patterns} x={{ key: "name", label: "Pattern" }} series={one("count", "Transactions")}>
          <BarsChart rows={patterns} x="name" series={one("count", "Transactions")} horizontal />
        </ChartPanel>
        {bucket && (
          <Panel className="xl:col-span-2" title={`Scores ${bucket}`} description={`${selected.length} transactions`} actions={<button type="button" className="text-xs text-primary hover:underline" onClick={() => setBucket(undefined)}>Close</button>}>
            <ul className="flex flex-wrap gap-2">
              {selected.slice(0, 24).map((t) => <li key={t.id} className="rounded-md border px-2 py-1"><TextLink href={`/transactions?id=${t.id}`}><Mono>{t.id}</Mono></TextLink></li>)}
              {selected.length > 24 && <li className="self-center text-xs text-muted-foreground">and {selected.length - 24} more</li>}
            </ul>
          </Panel>
        )}
        <ChartPanel title="Transaction velocity" description="Transactions by hour of day, UTC" rows={velocity} x={{ key: "hour", label: "Hour" }} series={velocitySeries}>
          <BarsChart rows={velocity} x="hour" series={velocitySeries} stacked />
        </ChartPanel>
        <ChartPanel title="Temporal activity" description="Weekly suspicious and high-risk transactions" rows={trend} x={{ key: "week", label: "Week of" }} series={trendSeries}>
          <TrendChart rows={trend} x="week" series={trendSeries} />
        </ChartPanel>
        <ChartPanel title="Network connectivity" description="Entities by number of relationships, all time" rows={connectivity} x={{ key: "links", label: "Relationships" }} series={one("count", "Entities", SERIES[2])}>
          <BarsChart rows={connectivity} x="links" series={one("count", "Entities", SERIES[2])} />
        </ChartPanel>
        <ChartPanel title="High-risk transaction sizes" description={`Scored ${thresholds.high} or above`} rows={byAmount} x={{ key: "band", label: "Amount" }} series={one("count", "Transactions", SERIES[3])}>
          <BarsChart rows={byAmount} x="band" series={one("count", "Transactions", SERIES[3])} />
        </ChartPanel>

        <Panel title="Suspicious clusters" flush>
          <div className="scrollbar-thin overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b">{["Network", "Entities", "Links", "Flagged", "Value", "Avg risk"].map((h) => <th key={h} scope="col" className="px-3 py-2 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody>
                {clusters.map((c) => (
                  <tr key={c.name} className="border-b border-border/60 last:border-0">
                    <th scope="row" className="px-3 py-2 font-normal whitespace-nowrap"><TextLink href={`/graph?focus=${c.focus}`}>{c.name}</TextLink></th>
                    <td className="px-3 py-2">{c.members}</td>
                    <td className="px-3 py-2">{c.links}</td>
                    <td className="px-3 py-2">{c.flagged}</td>
                    <td className="px-3 py-2"><Mono>{formatCompactMoney(c.value)}</Mono></td>
                    <td className="px-3 py-2"><RiskScore score={c.risk} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Entity risk ranking" description="Ten highest scores, all time" flush>
          <ol className="divide-y divide-border/60">
            {[...ENTITIES].sort((a, b) => b.riskScore - a.riskScore).slice(0, 10).map((e, i) => (
              <li key={e.id} className="flex items-center gap-3 px-4 py-1.5">
                <span className="w-5 text-right text-xs text-muted-foreground">{i + 1}</span>
                <TextLink href={`/entities?id=${e.id}`}><Mono>{e.id}</Mono></TextLink>
                <span className="min-w-0 flex-1 truncate">{e.label}</span>
                <RiskScore score={e.riskScore} />
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </>
  );
}

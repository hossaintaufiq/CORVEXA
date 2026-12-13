"use client";

import { BarsChart, ChartPanel, TrendChart } from "@/components/common/charts";
import { PageHeader, Panel, RiskScore, SeverityBadge, SimulatedNote, TextLink, Mono, EmptyState } from "@/components/common/ui";
import { SERIES, SEVERITY_COLOR } from "@/config/theme";
import { analystName, ENTITIES } from "@/data/mock";
import { useRanged } from "@/hooks/use-ranged";
import { countBy, dailySeries, isOpen, SEVERITIES, severityOf } from "@/lib/domain";
import { formatCompactMoney, formatDateTime, formatMoney, formatNumber, formatPercent, formatShortDate, titleCase } from "@/lib/format";
import { useStore, useThresholds } from "@/store";
import { GeoMap } from "./geo-map";
import { ThreatBanner } from "./threat-banner";

export function Overview() {
  const { transactions, alerts } = useRanged();
  const audit = useStore((s) => s.audit);
  const thresholds = useThresholds();

  const flagged = transactions.filter((t) => t.status !== "cleared");
  const open = alerts.filter((a) => isOpen(a.status));
  const highRisk = ENTITIES.filter((e) => e.riskScore >= thresholds.high);
  const exposure = open.reduce((sum, a) => sum + a.amountUsd, 0);
  const rate = transactions.length ? transactions.filter((t) => t.riskScore >= thresholds.medium).length / transactions.length : 0;

  const stats = [
    ["Transactions analyzed", formatNumber(transactions.length), "In the selected range"],
    ["Suspicious transactions", formatNumber(flagged.length), "Flagged, held or blocked"],
    ["Active fraud alerts", formatNumber(open.length), "Not resolved or closed"],
    ["High-risk entities", formatNumber(highRisk.length), `Score ${thresholds.high} or above, all time`],
    ["Estimated exposure", formatCompactMoney(exposure), "Value of open alerts"],
    ["Detection rate", formatPercent(rate), `Scored ${thresholds.medium} or above`],
  ];

  const daily = dailySeries(transactions).map((d) => ({ date: formatShortDate(d.date), total: d.total, suspicious: d.suspicious, volume: Math.round(d.volume) }));
  const bySeverity = countBy(transactions, (t) => severityOf(t.riskScore, thresholds));
  const distribution = SEVERITIES.map((s) => ({ band: titleCase(s), count: bySeverity[s] ?? 0, fill: SEVERITY_COLOR[s] }));

  return (
    <>
      <PageHeader title="Overview" description="Fraud activity across the demo portfolio." actions={<SimulatedNote>All figures are simulated demo data</SimulatedNote>} />
      <ThreatBanner />

      <dl className="mb-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-3 2xl:grid-cols-6">
        {stats.map(([label, value, hint]) => (
          <div key={label} className="bg-surface px-4 py-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{value}</dd>
            <dd className="text-xs text-muted-foreground">{hint}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-4 xl:grid-cols-3">
        <ChartPanel className="xl:col-span-2" title="Fraud trend" description="Suspicious transactions per day" rows={daily} x={{ key: "date", label: "Day" }} series={[{ key: "suspicious", label: "Suspicious", color: SERIES[1] }]}>
          <TrendChart rows={daily} x="date" series={[{ key: "suspicious", label: "Suspicious", color: SERIES[1] }]} />
        </ChartPanel>
        <ChartPanel title="Risk distribution" description="Transactions by severity band" rows={distribution} x={{ key: "band", label: "Severity" }} series={[{ key: "count", label: "Transactions", color: SERIES[0] }]}>
          <BarsChart rows={distribution} x="band" series={[{ key: "count", label: "Transactions", color: SERIES[0] }]} />
        </ChartPanel>

        <ChartPanel className="xl:col-span-3" title="Transaction volume" description="Value processed per day, USD" rows={daily} x={{ key: "date", label: "Day" }} series={[{ key: "volume", label: "Volume", color: SERIES[0] }]} format={formatCompactMoney}>
          <TrendChart rows={daily} x="date" series={[{ key: "volume", label: "Volume", color: SERIES[0] }]} format={formatCompactMoney} />
        </ChartPanel>

        <Panel className="xl:col-span-2" title="Recent fraud alerts" flush actions={<TextLink href="/alerts" className="text-xs">All alerts</TextLink>}>
          {alerts.length === 0 ? (
            <EmptyState title="No alerts in this range" hint="Widen the date range in the top bar." />
          ) : (
            <ul className="divide-y divide-border/60">
              {alerts.slice(0, 6).map((a) => (
                <li key={a.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5">
                  <TextLink href={`/alerts?id=${a.id}`}><Mono>{a.id}</Mono></TextLink>
                  <span className="min-w-48 flex-1 truncate">{a.reason}</span>
                  <SeverityBadge severity={severityOf(a.riskScore, thresholds)} />
                  <span className="w-20 text-right font-mono text-[13px]">{formatMoney(a.amountUsd)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Top suspicious entities" flush>
          <ul className="divide-y divide-border/60">
            {[...ENTITIES].sort((a, b) => b.riskScore - a.riskScore).slice(0, 6).map((e) => (
              <li key={e.id} className="flex items-center gap-3 px-4 py-2">
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{e.label}</span>
                  <TextLink href={`/entities?id=${e.id}`} className="font-mono text-xs">{e.id}</TextLink>
                </span>
                <RiskScore score={e.riskScore} />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel className="xl:col-span-2" title="Geographic risk" description="Flagged transactions by sender region">
          <GeoMap transactions={transactions} />
        </Panel>
        <Panel title="Recent investigation activity" flush>
          <ol className="divide-y divide-border/60">
            {audit.slice(0, 7).map((e) => (
              <li key={e.id} className="px-4 py-2">
                <p><span className="font-medium">{e.action}</span> <Mono className="text-muted-foreground">{e.targetId}</Mono></p>
                <p className="text-xs text-muted-foreground">{analystName(e.actorId)}, {formatDateTime(e.timestamp)}</p>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </>
  );
}

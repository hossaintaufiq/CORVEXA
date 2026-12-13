import { PageHeader, Panel } from "@/components/common/ui";
import { ENTITIES, RELATIONSHIPS, SEED_ALERTS, SEED_CASES, TRANSACTIONS } from "@/data/mock";
import { formatNumber } from "@/lib/format";

export default function OverviewPage() {
  const counts: [string, number][] = [
    ["Transactions", TRANSACTIONS.length],
    ["Entities", ENTITIES.length],
    ["Relationships", RELATIONSHIPS.length],
    ["Fraud alerts", SEED_ALERTS.length],
    ["Cases", SEED_CASES.length],
  ];
  return (
    <>
      <PageHeader title="Overview" description="Discover connections. Expose patterns. Understand risk." />
      <Panel title="Demo dataset" description="Synthetic records loaded into this workspace">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {counts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{formatNumber(value)}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </>
  );
}

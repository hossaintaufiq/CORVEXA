"use client";

import { useEffect } from "react";
import { DetailDrawer, Section } from "@/components/common/drawer";
import { Fields, Mono, RiskScore, SeverityBadge, StatusBadge, Tag, TextLink } from "@/components/common/ui";
import { GraphPreview } from "@/components/graph/graph-preview";
import { KIND } from "@/components/graph/kinds";
import { CLUSTERS, entityLabel, getEntity, transactionsFor } from "@/data/mock";
import { countBy, severityOf } from "@/lib/domain";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { edgesOf, sharedWith, withNeighbors } from "@/lib/graph";
import { useStore, useThresholds } from "@/store";

export function EntityDrawer({ id, onClose }: { id?: string; onClose: () => void }) {
  const alerts = useStore((s) => s.alerts);
  const thresholds = useThresholds();
  const entity = id ? getEntity(id) : undefined;

  useEffect(() => {
    if (entity) useStore.getState().logInspection(entity.id);
  }, [entity]);

  if (!entity) return null;
  const edges = edgesOf(entity.id);
  const summary = countBy(edges, (e) => e.type);
  const shared = sharedWith(entity.id);
  const history = [...transactionsFor(entity.id)].reverse();
  const related = alerts.filter((a) => a.entityIds.includes(entity.id));
  const near = [...withNeighbors([entity.id])].filter((n) => !n.startsWith("TXN")).slice(0, 18);

  return (
    <DetailDrawer open onClose={onClose} title={entity.label} subtitle={<span className="font-mono">{entity.id}</span>}>
      <div className="flex items-center gap-2"><RiskScore score={entity.riskScore} /><SeverityBadge severity={severityOf(entity.riskScore, thresholds)} /></div>
      <Fields
        items={[
          ["Type", KIND[entity.type].label],
          ["Region", entity.region],
          ["First seen", formatDate(entity.firstSeen)],
          ["Network", entity.cluster ? CLUSTERS[entity.cluster] : "No suspicious network"],
        ]}
      />
      <Section title="Risk indicators">
        {entity.indicators.length ? <div className="flex flex-wrap gap-1.5">{entity.indicators.map((i) => <Tag key={i} color="#d9a21b">{i}</Tag>)}</div> : <p className="text-muted-foreground">None recorded.</p>}
      </Section>
      <Section title="Relationship summary">
        <ul className="grid grid-cols-2 gap-2">
          {Object.entries(summary).map(([type, count]) => (
            <li key={type} className="flex justify-between rounded-md border px-2.5 py-1.5"><span className="font-mono text-[11px]">{type}</span><span className="font-semibold">{count}</span></li>
          ))}
        </ul>
      </Section>
      <Section title="Shared devices and identifiers">
        {shared.length ? (
          <ul className="divide-y divide-border/60 rounded-md border">
            {shared.map((s) => (
              <li key={s.via} className="px-3 py-1.5">
                <p><TextLink href={`/entities?id=${s.via}`}><Mono>{s.via}</Mono></TextLink> {entityLabel(s.via)}</p>
                <p className="text-xs text-muted-foreground">Also used by {s.others.join(", ")}</p>
              </li>
            ))}
          </ul>
        ) : <p className="text-muted-foreground">No device or identifier is shared with another entity.</p>}
      </Section>
      <Section title="Connections"><GraphPreview ids={near} focus={entity.id} /></Section>
      <Section title="Related alerts">
        {related.length ? (
          <ul className="space-y-1">
            {related.map((a) => (
              <li key={a.id} className="flex items-center gap-3">
                <TextLink href={`/alerts?id=${a.id}`}><Mono>{a.id}</Mono></TextLink>
                <span className="min-w-0 flex-1 truncate">{a.reason}</span>
                <StatusBadge status={a.status} />
              </li>
            ))}
          </ul>
        ) : <p className="text-muted-foreground">No alerts involve this entity.</p>}
      </Section>
      <Section title={`Transaction history (${history.length})`}>
        {history.length ? (
          <ul className="scrollbar-thin max-h-64 divide-y divide-border/60 overflow-y-auto rounded-md border">
            {history.map((t) => (
              <li key={t.id} className="flex items-center gap-3 px-3 py-1.5">
                <TextLink href={`/transactions?id=${t.id}`}><Mono>{t.id}</Mono></TextLink>
                <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{formatDateTime(t.timestamp)}</span>
                <Mono>{formatMoney(t.amount, t.currency)}</Mono>
                <RiskScore score={t.riskScore} />
              </li>
            ))}
          </ul>
        ) : <p className="text-muted-foreground">No direct transactions. Activity reaches this entity through its connections.</p>}
      </Section>
    </DetailDrawer>
  );
}

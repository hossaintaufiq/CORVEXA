"use client";

import { Expand, Flag } from "lucide-react";
import { Section } from "@/components/common/drawer";
import { Fields, Mono, RiskScore, SeverityBadge, Tag, TextLink } from "@/components/common/ui";
import { Button } from "@/components/ui/button";
import { getEntity, getTransaction, RELATIONSHIPS, TRANSACTIONS, transactionsFor } from "@/data/mock";
import { severityOf } from "@/lib/domain";
import { formatDateTime, formatMoney } from "@/lib/format";
import { edgesOf, neighbors, nodeInfo } from "@/lib/graph";
import { useStore, useThresholds } from "@/store";
import type { Transaction } from "@/types";
import { KIND } from "./kinds";

function TransactionList({ items }: { items: Transaction[] }) {
  if (!items.length) return <p className="text-muted-foreground">No transactions recorded.</p>;
  return (
    <ul className="divide-y divide-border/60 rounded-md border">
      {items.slice(0, 6).map((t) => (
        <li key={t.id} className="px-2.5 py-1.5">
          <div className="flex justify-between gap-2">
            <TextLink href={`/transactions?id=${t.id}`}><Mono>{t.id}</Mono></TextLink>
            <Mono>{formatMoney(t.amount, t.currency)}</Mono>
          </div>
          <p className="text-xs text-muted-foreground">{t.senderId} to {t.receiverId}, {formatDateTime(t.timestamp)}</p>
        </li>
      ))}
      {items.length > 6 && <li className="px-2.5 py-1.5 text-xs text-muted-foreground">{items.length - 6} older transactions not shown</li>}
    </ul>
  );
}

export function NodeDetails({ id, onExpand, hiddenNeighbors, onPathEnd }: {
  id: string; onExpand: () => void; hiddenNeighbors: number; onPathEnd: (end: "from" | "to") => void;
}) {
  const thresholds = useThresholds();
  const alerts = useStore((s) => s.alerts);
  const node = nodeInfo(id)!;
  const entity = getEntity(id);
  const txn = getTransaction(id);
  const activity = txn ? [txn] : [...transactionsFor(id)].reverse();
  const related = alerts.filter((a) => a.entityIds.includes(id) || a.transactionId === id);
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs text-muted-foreground">{KIND[node.kind].label}</p>
        <h2 className="text-base font-semibold break-words">{node.label}</h2>
        <Mono className="text-muted-foreground">{id}</Mono>
        <div className="mt-2 flex items-center gap-2">
          <RiskScore score={node.riskScore} />
          <SeverityBadge severity={severityOf(node.riskScore, thresholds)} />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={onExpand} disabled={!hiddenNeighbors}>
          <Expand /> {hiddenNeighbors ? `Expand ${hiddenNeighbors} connected` : "All connections shown"}
        </Button>
        <Button size="sm" variant="outline" onClick={() => onPathEnd("from")}><Flag /> Path start</Button>
        <Button size="sm" variant="outline" onClick={() => onPathEnd("to")}><Flag /> Path end</Button>
      </div>
      <Fields
        items={[
          ["Connections", neighbors(id).length],
          ["Transactions", activity.length],
          ["Recent activity", activity[0] ? formatDateTime(activity[0].timestamp) : "None"],
          ["Related alerts", related.length],
        ]}
      />
      {entity && <TextLink href={`/entities?id=${id}`}>Open entity profile</TextLink>}
      <Section title="Risk indicators">
        {(entity?.indicators ?? txn?.indicators ?? []).length ? (
          <div className="flex flex-wrap gap-1.5">{(entity?.indicators ?? txn!.indicators).map((i) => <Tag key={i} color="#d9a21b">{i}</Tag>)}</div>
        ) : <p className="text-muted-foreground">None recorded.</p>}
      </Section>
      <Section title="Associated transactions"><TransactionList items={activity} /></Section>
      <Section title="Related alerts">
        {related.length ? (
          <ul className="space-y-1">
            {related.slice(0, 6).map((a) => (
              <li key={a.id} className="flex justify-between gap-2">
                <TextLink href={`/alerts?id=${a.id}`}><Mono>{a.id}</Mono></TextLink>
                <RiskScore score={a.riskScore} />
              </li>
            ))}
          </ul>
        ) : <p className="text-muted-foreground">No alerts involve this node.</p>}
      </Section>
      <Section title="Relationships">
        <ul className="space-y-1 text-xs">
          {edgesOf(id).slice(0, 10).map((r) => (
            <li key={r.id}><Mono>{r.source}</Mono> <span className="text-muted-foreground">{r.type}</span> <Mono>{r.target}</Mono></li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

export function EdgeDetails({ id }: { id: string }) {
  const edge = RELATIONSHIPS.find((r) => r.id === id);
  if (!edge) return null;
  const ends = [edge.source, edge.target];
  const activity = TRANSACTIONS.filter((t) =>
    ends.includes(t.id) ||
    (edge.type === "TRANSFERS_TO" && t.senderId === edge.source && t.receiverId === edge.target) ||
    (edge.type === "USES_DEVICE" && t.senderId === edge.source && t.deviceId === edge.target),
  ).reverse();
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs text-muted-foreground">Relationship</p>
        <h2 className="font-mono text-base font-semibold">{edge.type}</h2>
        <p><Mono>{edge.source}</Mono> to <Mono>{edge.target}</Mono></p>
      </div>
      <Fields
        items={[
          ["Flagged", edge.suspicious ? "Linked to suspicious activity" : "No"],
          ["Observations", edge.count ?? 1],
          ["First seen", formatDateTime(edge.firstSeen)],
          ["Last seen", formatDateTime(edge.lastSeen)],
          ["Total value", edge.amountUsd ? formatMoney(edge.amountUsd) : "Not applicable"],
          ["Source of link", edge.evidence],
        ]}
      />
      {activity.length > 0 && <Section title="Transactions on this link"><TransactionList items={activity} /></Section>}
    </div>
  );
}

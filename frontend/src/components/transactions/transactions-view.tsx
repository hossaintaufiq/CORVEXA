"use client";

import { useState } from "react";
import { DataTable, SearchInput, Toolbar, type Column } from "@/components/common/data-table";
import { DetailDrawer, Section } from "@/components/common/drawer";
import { Fields, FilterSelect, Mono, PageHeader, Panel, RiskScore, SimulatedNote, StatusBadge, Tag, TextLink } from "@/components/common/ui";
import { GraphPreview } from "@/components/graph/graph-preview";
import { Button } from "@/components/ui/button";
import { entityLabel, getTransaction, PATTERNS, TRANSACTIONS } from "@/data/mock";
import { useRanged } from "@/hooks/use-ranged";
import { useSelection } from "@/hooks/use-selection";
import { formatDateTime, formatMoney } from "@/lib/format";
import { useStore } from "@/store";
import type { Transaction } from "@/types";

const EMPTY = { query: "", status: "all", pattern: "all", currency: "all", minRisk: "0" };

function TransactionDrawer({ id, onClose, onSelect }: { id?: string; onClose: () => void; onSelect: (id: string) => void }) {
  const alerts = useStore((s) => s.alerts);
  const t = id ? getTransaction(id) : undefined;
  if (!t) return null;
  const alert = alerts.find((a) => a.transactionId === t.id);
  const related = TRANSACTIONS.filter((o) => o.id !== t.id && (o.senderId === t.senderId || o.receiverId === t.receiverId || o.deviceId === t.deviceId))
    .sort((a, b) => Math.abs(Date.parse(a.timestamp) - Date.parse(t.timestamp)) - Math.abs(Date.parse(b.timestamp) - Date.parse(t.timestamp)))
    .slice(0, 6);
  const parties: [string, string][] = [["Sender", t.senderId], ["Receiver", t.receiverId], ["Device", t.deviceId]];

  return (
    <DetailDrawer open onClose={onClose} title={<span className="font-mono">{t.id}</span>} subtitle={`${formatMoney(t.amount, t.currency)} on ${formatDateTime(t.timestamp)}`}>
      <div className="flex items-center gap-2"><RiskScore score={t.riskScore} /><StatusBadge status={t.status} /></div>
      <Fields
        items={[
          ["Amount", <Mono key="a">{formatMoney(t.amount, t.currency)}</Mono>],
          ["Currency", t.currency],
          ["Merchant", t.merchantId ? entityLabel(t.merchantId) : "None"],
          ["Region", t.region],
          ["Alert", alert ? <TextLink key="al" href={`/alerts?id=${alert.id}`}><Mono>{alert.id}</Mono></TextLink> : "Not alerted"],
          ["Pattern", t.pattern ? PATTERNS[t.pattern].label : "None detected"],
        ]}
      />
      <Section title="Suspicious pattern indicators">
        {t.indicators.length ? (
          <>
            <div className="flex flex-wrap gap-1.5">{t.indicators.map((i) => <Tag key={i} color="#d9a21b">{i}</Tag>)}</div>
            <p className="mt-2 text-muted-foreground">{PATTERNS[t.pattern!].summary}</p>
          </>
        ) : <p className="text-muted-foreground">No indicators on this transaction.</p>}
      </Section>
      <Section title="Connected entities">
        <ul className="divide-y divide-border/60 rounded-md border">
          {parties.map(([role, entity]) => (
            <li key={role} className="flex items-center gap-3 px-3 py-1.5">
              <span className="w-16 text-xs text-muted-foreground">{role}</span>
              <span className="min-w-0 flex-1 truncate">{entityLabel(entity)}</span>
              <TextLink href={`/entities?id=${entity}`}><Mono>{entity}</Mono></TextLink>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Related transaction graph">
        <GraphPreview ids={[...new Set([t.senderId, t.receiverId, t.deviceId, ...related.map((r) => r.senderId), ...related.map((r) => r.receiverId)])]} focus={t.senderId} />
      </Section>
      <Section title="Related transactions">
        <ul className="divide-y divide-border/60 rounded-md border">
          {related.map((o) => (
            <li key={o.id} className="flex items-center gap-3 px-3 py-1.5">
              <Button variant="link" size="sm" className="h-auto p-0 font-mono" onClick={() => onSelect(o.id)}>{o.id}</Button>
              <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{o.senderId} to {o.receiverId}</span>
              <Mono>{formatMoney(o.amount, o.currency)}</Mono>
              <RiskScore score={o.riskScore} />
            </li>
          ))}
        </ul>
      </Section>
    </DetailDrawer>
  );
}

export function TransactionsView() {
  const { transactions } = useRanged();
  const [selected, select] = useSelection();
  const [filter, setFilter] = useState(EMPTY);
  const set = (patch: Partial<typeof EMPTY>) => setFilter((f) => ({ ...f, ...patch }));
  const needle = filter.query.trim().toLowerCase();
  const rows = transactions.filter(
    (t) =>
      (filter.status === "all" || t.status === filter.status) &&
      (filter.pattern === "all" || (t.pattern ?? "none") === filter.pattern) &&
      (filter.currency === "all" || t.currency === filter.currency) &&
      t.riskScore >= Number(filter.minRisk) &&
      `${t.id} ${t.senderId} ${t.receiverId} ${t.deviceId} ${entityLabel(t.senderId)} ${entityLabel(t.receiverId)}`.toLowerCase().includes(needle),
  );

  const party = (id: string) => (
    <span className="block min-w-28">
      <Mono>{id}</Mono>
      <span className="block truncate text-xs text-muted-foreground">{entityLabel(id)}</span>
    </span>
  );
  const columns: Column<Transaction>[] = [
    { key: "id", header: "Transaction", sortValue: (t) => t.id, render: (t) => <Mono>{t.id}</Mono> },
    { key: "from", header: "Sender", sortValue: (t) => t.senderId, render: (t) => party(t.senderId) },
    { key: "to", header: "Receiver", sortValue: (t) => t.receiverId, render: (t) => party(t.receiverId) },
    { key: "merchant", header: "Merchant", optional: true, render: (t) => (t.merchantId ? entityLabel(t.merchantId) : <span className="text-muted-foreground">None</span>) },
    { key: "amount", header: "Amount", align: "right", sortValue: (t) => t.amountUsd, render: (t) => <Mono>{formatMoney(t.amount, t.currency)}</Mono> },
    { key: "currency", header: "Currency", optional: true, sortValue: (t) => t.currency, render: (t) => t.currency },
    { key: "at", header: "Time", sortValue: (t) => t.timestamp, render: (t) => <span className="text-xs whitespace-nowrap">{formatDateTime(t.timestamp)}</span> },
    { key: "device", header: "Device", optional: true, sortValue: (t) => t.deviceId, render: (t) => <Mono>{t.deviceId}</Mono> },
    { key: "risk", header: "Risk", sortValue: (t) => t.riskScore, render: (t) => <RiskScore score={t.riskScore} /> },
    { key: "status", header: "Status", sortValue: (t) => t.status, render: (t) => <StatusBadge status={t.status} /> },
  ];

  return (
    <>
      <PageHeader title="Transactions" description="Search payments and follow them to the entities involved." actions={<SimulatedNote />} />
      <Panel flush>
        <Toolbar>
          <SearchInput value={filter.query} onChange={(query) => set({ query })} placeholder="Search ID, account, device or name" />
          <FilterSelect label="Status" value={filter.status} onChange={(status) => set({ status })} options={["all", "cleared", "flagged", "held", "blocked"]} />
          <FilterSelect label="Pattern" value={filter.pattern} onChange={(pattern) => set({ pattern })} options={["all", { value: "none", label: "None" }, ...Object.entries(PATTERNS).map(([value, p]) => ({ value, label: p.label }))]} />
          <FilterSelect label="Currency" value={filter.currency} onChange={(currency) => set({ currency })} options={[{ value: "all", label: "All" }, ...["USD", "EUR", "GBP"].map((c) => ({ value: c, label: c }))]} />
          <FilterSelect label="Minimum risk" value={filter.minRisk} onChange={(minRisk) => set({ minRisk })} options={["0", "45", "70", "85"].map((v) => ({ value: v, label: v === "0" ? "Any" : v }))} />
          <Button variant="ghost" size="sm" onClick={() => setFilter(EMPTY)}>Clear filters</Button>
        </Toolbar>
        <DataTable caption="Transactions" rows={rows} columns={columns} rowKey={(t) => t.id} onRowClick={(t) => select(t.id)} selectedKey={selected} initialSort={{ key: "at", desc: true }} pageSize={14} />
      </Panel>
      <TransactionDrawer id={selected} onClose={() => select()} onSelect={select} />
    </>
  );
}

"use client";

import { useState } from "react";
import { DataTable, SearchInput, Toolbar, type Column } from "@/components/common/data-table";
import { FilterSelect, Mono, PageHeader, Panel, RiskScore, SeverityBadge, SimulatedNote, StatusBadge } from "@/components/common/ui";
import { Button } from "@/components/ui/button";
import { analystName } from "@/data/mock";
import { useRanged } from "@/hooks/use-ranged";
import { useSelection } from "@/hooks/use-selection";
import { SEVERITIES, severityOf, WORKFLOW } from "@/lib/domain";
import { formatDateTime, formatMoney } from "@/lib/format";
import { useThresholds } from "@/store";
import type { FraudAlert } from "@/types";
import { AlertDrawer } from "./alert-drawer";

const EMPTY = { query: "", severity: "all", status: "all", minRisk: "0", from: "", to: "" };

export function AlertsView() {
  const { alerts } = useRanged();
  const thresholds = useThresholds();
  const [selected, select] = useSelection();
  const [filter, setFilter] = useState(EMPTY);
  const set = (patch: Partial<typeof EMPTY>) => setFilter((f) => ({ ...f, ...patch }));

  const needle = filter.query.trim().toLowerCase();
  const rows = alerts.filter((a) => {
    const day = a.detectedAt.slice(0, 10);
    return (
      (filter.severity === "all" || severityOf(a.riskScore, thresholds) === filter.severity) &&
      (filter.status === "all" || a.status === filter.status) &&
      a.riskScore >= Number(filter.minRisk) &&
      (!filter.from || day >= filter.from) &&
      (!filter.to || day <= filter.to) &&
      `${a.id} ${a.transactionId} ${a.reason} ${a.entityIds.join(" ")}`.toLowerCase().includes(needle)
    );
  });

  const columns: Column<FraudAlert>[] = [
    { key: "id", header: "Alert", sortValue: (a) => a.id, render: (a) => <Mono>{a.id}</Mono> },
    { key: "txn", header: "Transaction", optional: true, sortValue: (a) => a.transactionId, render: (a) => <Mono className="text-muted-foreground">{a.transactionId}</Mono> },
    { key: "risk", header: "Risk", sortValue: (a) => a.riskScore, render: (a) => <RiskScore score={a.riskScore} /> },
    { key: "severity", header: "Severity", sortValue: (a) => a.riskScore, render: (a) => <SeverityBadge severity={severityOf(a.riskScore, thresholds)} /> },
    { key: "reason", header: "Detection reason", render: (a) => <span className="line-clamp-2 min-w-56">{a.reason}</span> },
    { key: "entities", header: "Entities", optional: true, align: "right", sortValue: (a) => a.entityIds.length, render: (a) => a.entityIds.length },
    { key: "amount", header: "Amount", align: "right", sortValue: (a) => a.amountUsd, render: (a) => <Mono>{formatMoney(a.amountUsd)}</Mono> },
    { key: "at", header: "Detected", sortValue: (a) => a.detectedAt, render: (a) => <span className="text-xs whitespace-nowrap">{formatDateTime(a.detectedAt)}</span> },
    { key: "status", header: "Status", sortValue: (a) => a.status, render: (a) => <StatusBadge status={a.status} /> },
    { key: "owner", header: "Analyst", optional: true, sortValue: (a) => analystName(a.assigneeId), render: (a) => <span className="whitespace-nowrap">{analystName(a.assigneeId)}</span> },
  ];

  const date = "h-8 rounded-md border border-input bg-raised px-2 text-[13px] text-foreground";

  return (
    <>
      <PageHeader title="Fraud alerts" description="Triage detections, assign owners and escalate what needs a case." actions={<SimulatedNote />} />
      <Panel flush>
        <Toolbar>
          <SearchInput value={filter.query} onChange={(query) => set({ query })} placeholder="Search alert, transaction or entity" />
          <FilterSelect label="Severity" value={filter.severity} onChange={(severity) => set({ severity })} options={["all", ...SEVERITIES]} />
          <FilterSelect label="Status" value={filter.status} onChange={(status) => set({ status })} options={["all", ...WORKFLOW]} />
          <FilterSelect label="Minimum risk" value={filter.minRisk} onChange={(minRisk) => set({ minRisk })} options={["0", "50", "70", "85", "90"].map((v) => ({ value: v, label: v === "0" ? "Any" : v }))} />
          {(["from", "to"] as const).map((edge) => (
            <label key={edge} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              {edge === "from" ? "From" : "To"}
              <input type="date" value={filter[edge]} onChange={(e) => set({ [edge]: e.target.value })} className={date} />
            </label>
          ))}
          <Button variant="ghost" size="sm" onClick={() => setFilter(EMPTY)}>Clear filters</Button>
        </Toolbar>
        <DataTable caption="Fraud alerts" rows={rows} columns={columns} rowKey={(a) => a.id} onRowClick={(a) => select(a.id)} selectedKey={selected} initialSort={{ key: "at", desc: true }} pageSize={12} />
      </Panel>
      <AlertDrawer id={selected} onClose={() => select()} />
    </>
  );
}

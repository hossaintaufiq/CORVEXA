"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { DataTable, SearchInput, Toolbar } from "@/components/common/data-table";
import { FilterSelect, Mono, PageHeader, Panel, SimulatedNote, TextLink } from "@/components/common/ui";
import { Button } from "@/components/ui/button";
import { analystName, ANALYSTS } from "@/data/mock";
import { inRange } from "@/lib/domain";
import { formatDateTime, titleCase } from "@/lib/format";
import { useStore } from "@/store";
import type { AuditEvent } from "@/types";

const CATEGORIES = ["all", "alert", "case", "entity", "investigation", "assignment", "settings"];

const hrefFor = (id: string) =>
  id.startsWith("ALT") ? `/alerts?id=${id}` : id.startsWith("CASE") ? `/cases?id=${id}` : id.startsWith("TXN") ? `/transactions?id=${id}` : id === "workspace" ? "/settings" : `/entities?id=${id}`;

function download(events: AuditEvent[]) {
  const cell = (v: string) => `"${(/^[=+\-@]/.test(v) ? `'${v}` : v).replaceAll('"', '""')}"`;
  const rows = [["Timestamp", "Actor", "Category", "Action", "Target", "Details"], ...events.map((e) => [e.timestamp, analystName(e.actorId), e.category, e.action, e.targetId, e.details])];
  const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "corvexa-demo-audit.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function AuditView() {
  const audit = useStore((s) => s.audit);
  const range = useStore((s) => s.dateRange);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [actor, setActor] = useState("all");
  const rows = audit.filter(
    (e) =>
      inRange(e.timestamp, range) &&
      (category === "all" || e.category === category) &&
      (actor === "all" || e.actorId === actor) &&
      `${e.action} ${e.targetId} ${e.details}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <>
      <PageHeader title="Audit trail" description="Who did what, and when. Your own actions appear here as you work." actions={<><SimulatedNote /><Button variant="outline" onClick={() => download(rows)} disabled={!rows.length}><Download /> Export CSV</Button></>} />
      <Panel flush>
        <Toolbar>
          <SearchInput value={query} onChange={setQuery} placeholder="Search action, target or details" />
          <FilterSelect label="Category" value={category} onChange={setCategory} options={CATEGORIES} />
          <FilterSelect label="Actor" value={actor} onChange={setActor} options={[{ value: "all", label: "All" }, ...ANALYSTS.map((a) => ({ value: a.id, label: a.name }))]} />
        </Toolbar>
        <DataTable
          caption="Audit events"
          rows={rows}
          rowKey={(e) => e.id}
          initialSort={{ key: "at", desc: true }}
          pageSize={15}
          columns={[
            { key: "at", header: "Timestamp", sortValue: (e) => e.timestamp, render: (e) => <span className="text-xs whitespace-nowrap">{formatDateTime(e.timestamp)}</span> },
            { key: "actor", header: "Actor", sortValue: (e) => analystName(e.actorId), render: (e) => <span className="whitespace-nowrap">{analystName(e.actorId)}</span> },
            { key: "category", header: "Category", optional: true, sortValue: (e) => e.category, render: (e) => titleCase(e.category) },
            { key: "action", header: "Action", sortValue: (e) => e.action, render: (e) => <span className="whitespace-nowrap">{e.action}</span> },
            { key: "target", header: "Target", sortValue: (e) => e.targetId, render: (e) => <TextLink href={hrefFor(e.targetId)}><Mono>{e.targetId}</Mono></TextLink> },
            { key: "details", header: "Details", render: (e) => <span className="line-clamp-2 min-w-52">{e.details}</span> },
          ]}
        />
      </Panel>
    </>
  );
}

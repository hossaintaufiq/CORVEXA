"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { DataTable, SearchInput, Toolbar } from "@/components/common/data-table";
import { FilterSelect, Mono, PageHeader, Panel, SeverityBadge, SimulatedNote, StatusBadge } from "@/components/common/ui";
import { Button } from "@/components/ui/button";
import { analystName, ANALYSTS } from "@/data/mock";
import { useSelection } from "@/hooks/use-selection";
import { SEVERITIES, WORKFLOW } from "@/lib/domain";
import { formatDate } from "@/lib/format";
import { useStore } from "@/store";
import { CaseDrawer } from "./case-drawer";
import { CreateCaseDialog } from "./create-case-dialog";

export function CasesView() {
  const cases = useStore((s) => s.cases);
  const [selected, select] = useSelection();
  const [creating, setCreating] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [severity, setSeverity] = useState("all");
  const [owner, setOwner] = useState("all");
  const rows = cases.filter(
    (c) =>
      (status === "all" || c.status === status) &&
      (severity === "all" || c.severity === severity) &&
      (owner === "all" || (c.assigneeId ?? "none") === owner) &&
      `${c.id} ${c.title} ${c.alertIds.join(" ")} ${c.entityIds.join(" ")}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <>
      <PageHeader title="Case management" description="Group related alerts, assign owners and keep the history." actions={<><SimulatedNote /><Button onClick={() => setCreating(true)}><Plus /> New case</Button></>} />
      <Panel flush>
        <Toolbar>
          <SearchInput value={query} onChange={setQuery} placeholder="Search case, alert or entity" />
          <FilterSelect label="Status" value={status} onChange={setStatus} options={["all", ...WORKFLOW]} />
          <FilterSelect label="Severity" value={severity} onChange={setSeverity} options={["all", ...SEVERITIES]} />
          <FilterSelect label="Analyst" value={owner} onChange={setOwner} options={[{ value: "all", label: "All" }, { value: "none", label: "Unassigned" }, ...ANALYSTS.map((a) => ({ value: a.id, label: a.name }))]} />
        </Toolbar>
        <DataTable
          caption="Cases"
          rows={rows}
          rowKey={(c) => c.id}
          onRowClick={(c) => select(c.id)}
          selectedKey={selected}
          initialSort={{ key: "updated", desc: true }}
          pageSize={12}
          columns={[
            { key: "id", header: "Case", sortValue: (c) => c.id, render: (c) => <Mono>{c.id}</Mono> },
            { key: "title", header: "Title", sortValue: (c) => c.title, render: (c) => <span className="line-clamp-2 min-w-44">{c.title}</span> },
            { key: "owner", header: "Assigned analyst", sortValue: (c) => analystName(c.assigneeId), render: (c) => <span className="whitespace-nowrap">{analystName(c.assigneeId)}</span> },
            { key: "severity", header: "Severity", sortValue: (c) => SEVERITIES.length - SEVERITIES.indexOf(c.severity), render: (c) => <SeverityBadge severity={c.severity} /> },
            { key: "alerts", header: "Alerts", align: "right", sortValue: (c) => c.alertIds.length, render: (c) => c.alertIds.length },
            { key: "entities", header: "Entities", align: "right", optional: true, sortValue: (c) => c.entityIds.length, render: (c) => c.entityIds.length },
            { key: "status", header: "Status", sortValue: (c) => c.status, render: (c) => <StatusBadge status={c.status} /> },
            { key: "created", header: "Created", optional: true, sortValue: (c) => c.createdAt, render: (c) => <span className="text-xs whitespace-nowrap">{formatDate(c.createdAt)}</span> },
            { key: "updated", header: "Last updated", sortValue: (c) => c.updatedAt, render: (c) => <span className="text-xs whitespace-nowrap">{formatDate(c.updatedAt)}</span> },
          ]}
        />
      </Panel>
      <CaseDrawer key={selected} id={selected} onClose={() => select()} />
      <CreateCaseDialog open={creating} onClose={() => setCreating(false)} onCreated={select} />
    </>
  );
}

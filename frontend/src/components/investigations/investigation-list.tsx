"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DataTable, SearchInput, Toolbar } from "@/components/common/data-table";
import { FilterSelect, Mono, PageHeader, Panel, SeverityBadge, SimulatedNote, StatusBadge } from "@/components/common/ui";
import { analystName } from "@/data/mock";
import { WORKFLOW } from "@/lib/domain";
import { formatDateTime } from "@/lib/format";
import { useStore } from "@/store";

export function InvestigationList() {
  const router = useRouter();
  const cases = useStore((s) => s.cases);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const rows = cases.filter(
    (c) => (status === "all" || c.status === status) && `${c.id} ${c.title} ${c.entityIds.join(" ")}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <PageHeader title="Investigation workspace" description="Choose a case to review its evidence, doubts and next steps." actions={<SimulatedNote />} />
      <Panel flush>
        <Toolbar>
          <SearchInput value={query} onChange={setQuery} placeholder="Search case or entity" />
          <FilterSelect label="Status" value={status} onChange={setStatus} options={["all", ...WORKFLOW]} />
        </Toolbar>
        <DataTable
          caption="Investigations"
          rows={rows}
          rowKey={(c) => c.id}
          onRowClick={(c) => router.push(`/investigations/${c.id}`)}
          initialSort={{ key: "updated", desc: true }}
          columns={[
            { key: "id", header: "Case", sortValue: (c) => c.id, render: (c) => <Mono>{c.id}</Mono> },
            { key: "title", header: "Title", sortValue: (c) => c.title, render: (c) => c.title },
            { key: "severity", header: "Severity", render: (c) => <SeverityBadge severity={c.severity} /> },
            { key: "status", header: "Status", sortValue: (c) => c.status, render: (c) => <StatusBadge status={c.status} /> },
            { key: "owner", header: "Analyst", optional: true, render: (c) => analystName(c.assigneeId) },
            { key: "alerts", header: "Alerts", align: "right", sortValue: (c) => c.alertIds.length, render: (c) => c.alertIds.length },
            { key: "updated", header: "Updated", optional: true, sortValue: (c) => c.updatedAt, render: (c) => <span className="text-xs">{formatDateTime(c.updatedAt)}</span> },
          ]}
        />
      </Panel>
    </>
  );
}

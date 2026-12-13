"use client";

import { useState } from "react";
import { DataTable, SearchInput, Toolbar } from "@/components/common/data-table";
import { FilterSelect, Mono, PageHeader, Panel, RiskScore, SimulatedNote, Tag } from "@/components/common/ui";
import { KIND } from "@/components/graph/kinds";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ENTITIES, transactionsFor } from "@/data/mock";
import { useSelection } from "@/hooks/use-selection";
import { severityOf } from "@/lib/domain";
import { edgesOf, sharedWith } from "@/lib/graph";
import { useThresholds } from "@/store";
import type { EntityType } from "@/types";
import { EntityDrawer } from "./entity-drawer";

const CATEGORIES: { value: string; label: string; types?: EntityType[] }[] = [
  { value: "all", label: "All" },
  { value: "accounts", label: "Accounts", types: ["account"] },
  { value: "individuals", label: "Individuals", types: ["person"] },
  { value: "devices", label: "Devices", types: ["device"] },
  { value: "merchants", label: "Merchants", types: ["merchant"] },
  { value: "beneficiaries", label: "Beneficiaries", types: ["beneficiary"] },
  { value: "identifiers", label: "Shared identifiers", types: ["address", "email", "phone"] },
];

const PROFILES = ENTITIES.map((e) => ({ ...e, links: edgesOf(e.id).length, payments: transactionsFor(e.id).length, shared: sharedWith(e.id).length }));

export function EntitiesView() {
  const thresholds = useThresholds();
  const [selected, select] = useSelection();
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [severity, setSeverity] = useState("all");
  const types = CATEGORIES.find((c) => c.value === category)?.types;
  const rows = PROFILES.filter(
    (e) =>
      (!types || types.includes(e.type)) &&
      (severity === "all" || severityOf(e.riskScore, thresholds) === severity) &&
      `${e.id} ${e.label} ${e.region}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <>
      <PageHeader title="Entity intelligence" description="Profiles for every account, person, device, merchant, beneficiary and identifier." actions={<SimulatedNote />} />
      <Tabs value={category} onValueChange={(v) => setCategory(String(v))} className="mb-3">
        <TabsList className="h-auto! flex-wrap">
          {CATEGORIES.map((c) => <TabsTrigger key={c.value} value={c.value} className="px-3 py-1">{c.label}</TabsTrigger>)}
        </TabsList>
      </Tabs>
      <Panel flush>
        <Toolbar>
          <SearchInput value={query} onChange={setQuery} placeholder="Search entity ID, name or region" />
          <FilterSelect label="Severity" value={severity} onChange={setSeverity} options={["all", "critical", "high", "medium", "low"]} />
        </Toolbar>
        <DataTable
          caption="Entities"
          rows={rows}
          rowKey={(e) => e.id}
          onRowClick={(e) => select(e.id)}
          selectedKey={selected}
          initialSort={{ key: "risk", desc: true }}
          pageSize={14}
          columns={[
            { key: "id", header: "ID", sortValue: (e) => e.id, render: (e) => <Mono>{e.id}</Mono> },
            { key: "label", header: "Name", sortValue: (e) => e.label, render: (e) => <span className="whitespace-nowrap">{e.label}</span> },
            { key: "type", header: "Type", sortValue: (e) => e.type, render: (e) => { const Icon = KIND[e.type].icon; return <span className="flex items-center gap-1.5"><Icon aria-hidden className="size-3.5 text-muted-foreground" />{KIND[e.type].label}</span>; } },
            { key: "risk", header: "Risk", sortValue: (e) => e.riskScore, render: (e) => <RiskScore score={e.riskScore} /> },
            { key: "links", header: "Relationships", align: "right", sortValue: (e) => e.links, render: (e) => e.links },
            { key: "payments", header: "Payments", align: "right", optional: true, sortValue: (e) => e.payments, render: (e) => e.payments },
            { key: "shared", header: "Sharing", sortValue: (e) => e.shared, render: (e) => (e.shared ? <Tag color="#d9a21b">{e.shared} shared</Tag> : <span className="text-muted-foreground">None</span>) },
            { key: "region", header: "Region", optional: true, sortValue: (e) => e.region, render: (e) => e.region },
          ]}
        />
      </Panel>
      <EntityDrawer id={selected} onClose={() => select()} />
    </>
  );
}

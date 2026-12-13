"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FolderSearch } from "lucide-react";
import { AnalystSelect } from "@/components/common/analyst-select";
import { DetailDrawer, Section } from "@/components/common/drawer";
import { Notes } from "@/components/common/notes";
import { Fields, FilterSelect, Mono, RiskScore, SeverityBadge, TextLink } from "@/components/common/ui";
import { Button } from "@/components/ui/button";
import { analystName, entityLabel } from "@/data/mock";
import { WORKFLOW } from "@/lib/domain";
import { formatDateTime } from "@/lib/format";
import { useStore } from "@/store";
import type { WorkflowStatus } from "@/types";
import { AlertPicker } from "./alert-picker";

export function CaseDrawer({ id, onClose }: { id?: string; onClose: () => void }) {
  const router = useRouter();
  const current = useStore((s) => s.cases.find((c) => c.id === id));
  const alerts = useStore((s) => s.alerts);
  const audit = useStore((s) => s.audit);
  const { setCaseStatus, assignCase, addCaseNote, attachAlerts } = useStore.getState();
  const [picked, setPicked] = useState<string[]>([]);
  if (!current) return null;
  const history = audit.filter((e) => e.targetId === current.id);

  return (
    <DetailDrawer
      open
      onClose={onClose}
      title={current.title}
      subtitle={<span className="font-mono">{current.id}</span>}
      footer={<Button onClick={() => router.push(`/investigations/${current.id}`)}><FolderSearch /> Open investigation</Button>}
    >
      <div className="flex flex-wrap items-center gap-3">
        <SeverityBadge severity={current.severity} />
        <FilterSelect label="Status" value={current.status} onChange={(s) => setCaseStatus(current.id, s as WorkflowStatus)} options={WORKFLOW} />
        <AnalystSelect value={current.assigneeId} onChange={(a) => assignCase(current.id, a)} />
      </div>
      <Fields items={[["Created", formatDateTime(current.createdAt)], ["Last updated", formatDateTime(current.updatedAt)]]} />
      <Section title={`Related alerts (${current.alertIds.length})`}>
        {current.alertIds.length === 0 ? <p className="text-muted-foreground">No alerts attached yet.</p> : (
          <ul className="divide-y divide-border/60 rounded-md border">
            {alerts.filter((a) => current.alertIds.includes(a.id)).map((a) => (
              <li key={a.id} className="flex items-center gap-3 px-3 py-1.5">
                <TextLink href={`/alerts?id=${a.id}`}><Mono>{a.id}</Mono></TextLink>
                <span className="min-w-0 flex-1 truncate">{a.reason}</span>
                <RiskScore score={a.riskScore} />
              </li>
            ))}
          </ul>
        )}
      </Section>
      <Section title="Attach alerts">
        <AlertPicker selected={picked} onChange={setPicked} exclude={current.alertIds} />
        <Button size="sm" className="mt-2" disabled={!picked.length} onClick={() => { attachAlerts(current.id, picked); setPicked([]); }}>
          Attach {picked.length || ""} selected
        </Button>
      </Section>
      <Section title={`Related entities (${current.entityIds.length})`}>
        <ul className="flex flex-wrap gap-1.5">
          {current.entityIds.map((e) => (
            <li key={e} title={entityLabel(e)} className="rounded-md border px-2 py-0.5"><TextLink href={`/entities?id=${e}`}><Mono>{e}</Mono></TextLink></li>
          ))}
        </ul>
      </Section>
      <Section title="Notes"><Notes notes={current.notes} onAdd={(t) => addCaseNote(current.id, t)} /></Section>
      <Section title="Investigation history">
        <ol className="space-y-2 border-l pl-3">
          {history.map((e) => (
            <li key={e.id}>
              <p><span className="font-medium">{e.action}</span>: {e.details}</p>
              <p className="text-xs text-muted-foreground">{analystName(e.actorId)}, {formatDateTime(e.timestamp)}</p>
            </li>
          ))}
        </ol>
      </Section>
    </DetailDrawer>
  );
}

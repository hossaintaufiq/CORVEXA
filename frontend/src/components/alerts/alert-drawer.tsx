"use client";

import { useRouter } from "next/navigation";
import { CheckCheck, FolderSearch, TrendingUp } from "lucide-react";
import { AnalystSelect } from "@/components/common/analyst-select";
import { DetailDrawer, Section } from "@/components/common/drawer";
import { Notes } from "@/components/common/notes";
import { Fields, Mono, RiskScore, SeverityBadge, StatusBadge, Tag, TextLink } from "@/components/common/ui";
import { Button } from "@/components/ui/button";
import { hasRoute } from "@/config/nav";
import { entityLabel, getTransaction, PATTERNS } from "@/data/mock";
import { isOpen, severityOf } from "@/lib/domain";
import { formatDateTime, formatMoney } from "@/lib/format";
import { useStore, useThresholds } from "@/store";

export function AlertDrawer({ id, onClose }: { id?: string; onClose: () => void }) {
  const router = useRouter();
  const alert = useStore((s) => s.alerts.find((a) => a.id === id));
  const linkedCase = useStore((s) => s.cases.find((c) => id && c.alertIds.includes(id)));
  const { assignAlert, reviewAlert, addAlertNote, openInvestigation, escalateAlert } = useStore.getState();
  const thresholds = useThresholds();
  if (!alert) return null;
  const transaction = getTransaction(alert.transactionId)!;
  const profile = PATTERNS[alert.pattern];

  return (
    <DetailDrawer
      open
      onClose={onClose}
      title={<span className="font-mono">{alert.id}</span>}
      subtitle={alert.reason}
      footer={
        <>
          {hasRoute("/investigations") && (
            <Button onClick={() => router.push(`/investigations/${openInvestigation(alert.id)}`)}>
              <FolderSearch /> Open investigation
            </Button>
          )}
          <Button variant="outline" disabled={alert.status === "escalated" || !isOpen(alert.status)} onClick={() => escalateAlert(alert.id)}>
            <TrendingUp /> {alert.status === "escalated" ? "Escalated" : "Escalate case"}
          </Button>
          <Button variant="outline" disabled={alert.reviewed} onClick={() => reviewAlert(alert.id)}>
            <CheckCheck /> {alert.reviewed ? "Reviewed" : "Mark as reviewed"}
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <RiskScore score={alert.riskScore} />
        <SeverityBadge severity={severityOf(alert.riskScore, thresholds)} />
        <StatusBadge status={alert.status} />
      </div>
      <Fields
        items={[
          ["Transaction", <TextLink key="t" href={`/transactions?id=${transaction.id}`}><Mono>{transaction.id}</Mono></TextLink>],
          ["Amount", <Mono key="a">{formatMoney(transaction.amount, transaction.currency)}</Mono>],
          ["Detected", formatDateTime(alert.detectedAt)],
          ["Pattern", profile.label],
          ["Case", linkedCase ? <TextLink key="c" href={`/investigations/${linkedCase.id}`}><Mono>{linkedCase.id}</Mono></TextLink> : "None yet"],
        ]}
      />
      <AnalystSelect label="Assigned to" value={alert.assigneeId} onChange={(a) => assignAlert(alert.id, a)} />
      <Section title="Why it was flagged">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {profile.indicators.map((i) => <Tag key={i} color="#22d3ee">{i}</Tag>)}
        </div>
        <p className="text-muted-foreground">{profile.summary}</p>
      </Section>
      <Section title="Connected entities">
        <ul className="divide-y divide-border/60 rounded-md border">
          {alert.entityIds.map((entity) => (
            <li key={entity} className="flex items-center justify-between gap-3 px-3 py-1.5">
              <span className="truncate">{entityLabel(entity)}</span>
              <TextLink href={`/entities?id=${entity}`}><Mono>{entity}</Mono></TextLink>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Notes">
        <Notes notes={alert.notes} onAdd={(text) => addAlertNote(alert.id, text)} />
      </Section>
    </DetailDrawer>
  );
}

"use client";

import { useState } from "react";
import { AnalystSelect } from "@/components/common/analyst-select";
import { FilterSelect } from "@/components/common/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CURRENT_USER_ID } from "@/data/mock";
import { SEVERITIES } from "@/lib/domain";
import { useStore } from "@/store";
import type { Severity } from "@/types";
import { AlertPicker } from "./alert-picker";

export function CreateCaseDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <CreateCaseForm onCreated={onCreated} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}

/** Mounted only while the dialog is open, so it starts empty every time. */
function CreateCaseForm({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const [title, setTitle] = useState("");
  const [severity, setSeverity] = useState("auto");
  const [assigneeId, setAssignee] = useState<string | undefined>(CURRENT_USER_ID);
  const [alertIds, setAlertIds] = useState<string[]>([]);
  const [error, setError] = useState("");

  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return setError("Enter a title for the case.");
        const id = useStore.getState().createCase({ title, assigneeId, alertIds, severity: severity === "auto" ? undefined : (severity as Severity) });
        onClose();
        onCreated(id);
      }}
    >
      <DialogHeader>
        <DialogTitle>New case</DialogTitle>
        <DialogDescription>Saved in this browser only.</DialogDescription>
      </DialogHeader>
      <label className="grid gap-1 text-xs text-muted-foreground">
        Title
        <Input value={title} onChange={(e) => { setTitle(e.target.value); setError(""); }} aria-invalid={!!error} className="text-foreground" />
        {error && <span role="alert" className="text-critical">{error}</span>}
      </label>
      <div className="flex flex-wrap gap-3">
        <FilterSelect label="Severity" value={severity} onChange={setSeverity} options={[{ value: "auto", label: "From alerts" }, ...SEVERITIES]} />
        <AnalystSelect value={assigneeId} onChange={setAssignee} />
      </div>
      <AlertPicker selected={alertIds} onChange={setAlertIds} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit">Create case</Button>
      </DialogFooter>
    </form>
  );
}

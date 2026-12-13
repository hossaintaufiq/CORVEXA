"use client";

import { Check } from "lucide-react";
import { cn } from "cn";
import { WORKFLOW } from "@/lib/domain";
import { titleCase } from "@/lib/format";
import type { WorkflowStatus } from "@/types";

/** The five stages are a real sequence, shown as one; any stage can be selected. */
export function Workflow({ status, onChange }: { status: WorkflowStatus; onChange: (s: WorkflowStatus) => void }) {
  const at = WORKFLOW.indexOf(status);
  return (
    <ol aria-label="Investigation status" className="mb-4 grid grid-cols-5 overflow-hidden rounded-lg border bg-surface">
      {WORKFLOW.map((step, i) => (
        <li key={step} className="border-l first:border-0">
          <button
            type="button"
            onClick={() => onChange(step)}
            aria-current={i === at ? "step" : undefined}
            className={cn(
              "flex w-full flex-col items-center gap-1 border-b-2 border-transparent px-1 py-2.5 text-xs font-medium transition-colors hover:bg-raised sm:flex-row sm:justify-center sm:gap-2 sm:text-[13px]",
              i === at && "border-primary bg-accent text-foreground",
              i !== at && "text-muted-foreground",
            )}
          >
            <span className={cn("grid size-5 place-items-center rounded-full border text-[11px]", i < at && "border-success/60 text-success", i === at && "border-primary text-primary")}>
              {i < at ? <Check className="size-3" /> : i + 1}
            </span>
            {titleCase(step)}
          </button>
        </li>
      ))}
    </ol>
  );
}

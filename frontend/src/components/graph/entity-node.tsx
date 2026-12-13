import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { cn } from "cn";
import { SEVERITY_COLOR } from "@/config/theme";
import type { GraphNodeInfo } from "@/lib/graph";
import type { Severity } from "@/types";
import { KIND } from "./kinds";

export type EntityFlowNode = Node<GraphNodeInfo & { severity: Severity; active: boolean; dim: boolean }, "entity">;

const hidden = "!pointer-events-none !top-[22px] !left-1/2 !h-px !w-px !min-h-0 !min-w-0 !border-0 !bg-transparent";

export function EntityNode({ data }: NodeProps<EntityFlowNode>) {
  const Icon = KIND[data.kind].icon;
  const color = SEVERITY_COLOR[data.severity];
  return (
    <div className={cn("flex w-24 flex-col items-center transition-opacity", data.dim && "opacity-25")}>
      <Handle type="target" position={Position.Top} className={hidden} />
      <div
        className={cn("grid size-11 place-items-center border-2 bg-surface", data.kind === "transaction" ? "rounded-md" : "rounded-full")}
        style={{ borderColor: color, boxShadow: data.active ? `0 0 0 4px #22d3ee66, 0 0 18px #22d3ee55` : undefined }}
      >
        <Icon aria-hidden className="size-5" />
      </div>
      <span className="mt-1 max-w-full truncate rounded-sm bg-background/85 px-1 font-mono text-[10px] leading-4">{data.id}</span>
      <Handle type="source" position={Position.Bottom} className={hidden} />
    </div>
  );
}

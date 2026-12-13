import type { Metadata } from "next";
import { Suspense } from "react";
import { Explorer } from "@/components/graph/explorer";

export const metadata: Metadata = { title: "Graph explorer" };

export default function GraphPage() {
  return (
    <Suspense>
      <Explorer />
    </Suspense>
  );
}

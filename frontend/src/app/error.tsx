"use client";

import { TriangleAlert } from "lucide-react";
import { EmptyState } from "@/components/common/ui";
import { Button } from "@/components/ui/button";

export default function Error({ unstable_retry }: { error: Error; unstable_retry: () => void }) {
  return (
    <EmptyState
      icon={TriangleAlert}
      title="This page failed to load"
      hint="Try again. If it keeps failing, reset the demo data from the account menu."
      action={<Button onClick={() => unstable_retry()}>Try again</Button>}
    />
  );
}

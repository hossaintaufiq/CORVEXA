import type { Metadata } from "next";
import { Suspense } from "react";
import { EntitiesView } from "@/components/entities/entities-view";

export const metadata: Metadata = { title: "Entity intelligence" };

export default function Page() {
  return (
    <Suspense>
      <EntitiesView />
    </Suspense>
  );
}

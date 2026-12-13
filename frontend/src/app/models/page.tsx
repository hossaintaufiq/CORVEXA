import type { Metadata } from "next";
import { ModelsView } from "@/components/models/models-view";

export const metadata: Metadata = { title: "Model performance" };

export default function ModelsPage() {
  return <ModelsView />;
}

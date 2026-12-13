import type { Metadata } from "next";
import { InvestigationList } from "@/components/investigations/investigation-list";

export const metadata: Metadata = { title: "Investigation workspace" };

export default function InvestigationsPage() {
  return <InvestigationList />;
}

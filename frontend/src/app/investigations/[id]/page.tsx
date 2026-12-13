import type { Metadata } from "next";
import { Workspace } from "@/components/investigations/workspace";

export async function generateMetadata({ params }: PageProps<"/investigations/[id]">): Promise<Metadata> {
  return { title: (await params).id };
}

export default async function InvestigationPage({ params }: PageProps<"/investigations/[id]">) {
  return <Workspace caseId={(await params).id} />;
}

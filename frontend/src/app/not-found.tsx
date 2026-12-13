import { EmptyState, TextLink } from "@/components/common/ui";

export default function NotFound() {
  return <EmptyState title="Page not found" hint="This address does not match a Corvexa page." action={<TextLink href="/">Go to overview</TextLink>} />;
}

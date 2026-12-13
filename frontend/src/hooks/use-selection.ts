"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** Keeps the open record in the URL, so drawers can be linked and closed with Back. */
export function useSelection(param = "id") {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const select = (value?: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(param, value);
    else next.delete(param);
    router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
  };
  return [params.get(param) ?? undefined, select] as const;
}

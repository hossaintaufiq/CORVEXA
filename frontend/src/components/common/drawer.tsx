"use client";

import { useRef, type ReactNode } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export function DetailDrawer({
  open, onClose, title, subtitle, children, footer,
}: {
  open: boolean; onClose: () => void; title: ReactNode; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode;
}) {
  // Focus the panel itself, so opening it never jumps to a link halfway down.
  const panel = useRef<HTMLDivElement>(null);
  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent ref={panel} initialFocus={panel} className="outline-none gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        <SheetHeader className="border-b pr-12">
          <SheetTitle>{title}</SheetTitle>
          {subtitle && <SheetDescription>{subtitle}</SheetDescription>}
        </SheetHeader>
        <div className="scrollbar-thin min-h-0 flex-1 space-y-5 overflow-y-auto p-4">{children}</div>
        {footer && <div className="flex flex-wrap gap-2 border-t p-3">{footer}</div>}
      </SheetContent>
    </Sheet>
  );
}

export const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h3 className="mb-2 text-[13px] font-semibold">{title}</h3>
    {children}
  </section>
);

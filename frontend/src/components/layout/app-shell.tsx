"use client";

import { MotionConfig, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useStore } from "@/store";
import { LogoMark, Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

/** Saved demo state lives in localStorage, so pages render only once it has loaded. */
function useHydrated() {
  useEffect(() => {
    void useStore.persist.rehydrate();
  }, []);
  return useSyncExternalStore(
    (onChange) => useStore.persist.onFinishHydration(onChange),
    () => useStore.persist.hasHydrated(),
    () => false,
  );
}

function Loading() {
  return (
    <div role="status" className="grid min-h-dvh place-items-center">
      <div className="flex flex-col items-center gap-3">
        <LogoMark className="size-12 animate-pulse" />
        <p className="text-muted-foreground">Loading workspace</p>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const pathname = usePathname();
  const reduceMotion = useStore((s) => s.settings.display.reduceMotion);

  if (!hydrated) return <Loading />;

  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
      <a href="#main" className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <div className="flex">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <Topbar />
          <motion.main key={pathname} id="main" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }} className="mx-auto max-w-[1600px] p-3 sm:p-5">
            {children}
          </motion.main>
        </div>
      </div>
    </MotionConfig>
  );
}

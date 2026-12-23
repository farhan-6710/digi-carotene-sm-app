import { Outlet } from "react-router";

import { PublicFooter } from "@/components/site/PublicFooter";
import { PublicHeader } from "@/components/site/PublicHeader";
import { useHashScroll } from "@/hooks/site/useHashScroll";

// The frame around every page of the public website
export function PublicLayout() {
  useHashScroll();

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <PublicHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}

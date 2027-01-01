import { Outlet } from "react-router";

import { PublicFooter } from "@/components/site/PublicFooter";
import { PublicHeader } from "@/components/site/PublicHeader";
import { useScrollOnNavigation } from "@/hooks/site/useScrollOnNavigation";

// The frame around every page of the public website, which has its own font
export function PublicLayout() {
  useScrollOnNavigation();

  return (
    <div className="flex min-h-dvh flex-col bg-background font-website text-foreground">
      <PublicHeader />
      {/* pt-16: the height of the header, which stands above the page */}
      <main className="flex-1 overflow-x-clip pt-16">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}

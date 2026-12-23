import { Eye } from "lucide-react";
import { Outlet } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { ThemeModeToggle } from "@/components/shared/ThemeModeToggle";
import { LogoLink } from "@/components/site/LogoLink";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/constants/shared/brand";
import { companyContact } from "@/constants/shared/companyContact";

// The frame around a shared page, for a guest without an account: who shares it, and how to reach them
export function ShareLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <FadeIn kind="header" className="mr-auto">
            <LogoLink />
          </FadeIn>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Eye className="size-4" aria-hidden="true" />
            View only
          </span>
          <ThemeModeToggle />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
      <footer className="border-t px-4 py-5 text-center text-muted-foreground">
        Shared with you by {BRAND.name}. Questions?{" "}
        <Button asChild variant="link" size="inline">
          <a href={companyContact.emailHref}>{companyContact.email}</a>
        </Button>
      </footer>
    </div>
  );
}

import { useState } from "react";
import { m } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useLocation } from "react-router";

import { ThemeModeToggle } from "@/components/shared/ThemeModeToggle";
import { LogoLink } from "@/components/site/LogoLink";
import { PortalButton } from "@/components/site/PortalButton";
import { PublicHeaderLinks } from "@/components/site/PublicHeaderLinks";
import { Button } from "@/components/ui/button";

// The header of the public website: logo, links, light or dark, and the way into the portals.
// On a phone the links are in a menu
export function PublicHeader() {
  const { key } = useLocation();
  // The menu belongs to the place where it was opened, so it closes when another one opens
  const [menuPlace, setMenuPlace] = useState(null);
  const isMenuOpen = menuPlace === key;

  return (
    // fixed and layoutScroll: the mark of the open link slides inside the header, also when the click scrolls the page
    <m.header
      layoutScroll
      className="fixed inset-x-0 top-0 z-40 h-16 border-b bg-background/90 backdrop-blur-md"
      onKeyDown={(event) => (event.key === "Escape" ? setMenuPlace(null) : undefined)}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center gap-2 px-4 sm:px-6">
        <LogoLink className="mr-auto" />
        <nav aria-label="Main pages" className="hidden gap-1 md:mr-4 md:flex">
          <PublicHeaderLinks />
        </nav>
        <ThemeModeToggle />
        <PortalButton className="max-sm:hidden" />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="md:hidden"
          onClick={() => setMenuPlace(isMenuOpen ? null : key)}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
      </div>

      {isMenuOpen ? (
        <nav
          aria-label="Main pages"
          className="absolute inset-x-0 top-full flex flex-col gap-1 border-b bg-background px-4 py-3 shadow-floating sm:px-6 md:hidden"
        >
          <PublicHeaderLinks onClick={() => setMenuPlace(null)} />
          <PortalButton className="mt-2 sm:hidden" />
        </nav>
      ) : null}
    </m.header>
  );
}

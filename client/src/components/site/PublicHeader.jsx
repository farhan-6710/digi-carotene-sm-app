import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router";

import { PublicHeaderActions } from "@/components/site/PublicHeaderActions";
import { PublicHeaderLogo } from "@/components/site/PublicHeaderLogo";
import { PublicHeaderMobileMenu } from "@/components/site/PublicHeaderMobileMenu";
import { PublicHeaderNav } from "@/components/site/PublicHeaderNav";
import { HEADER_SCROLL_THRESHOLD_PX } from "@/constants/site/nav";
import { scrollToSectionWhenReady, scrollToTop } from "@/utils/site/scrollToSection";

// The header of the public website. It gets a background once the page is scrolled
export function PublicHeader() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const checkScroll = () => setIsScrolled(window.scrollY > HEADER_SCROLL_THRESHOLD_PX);
    window.addEventListener("scroll", checkScroll);
    return () => window.removeEventListener("scroll", checkScroll);
  }, []);

  // Close the mobile menu after every navigation, also with the back button
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address changed outside this component
    setIsMenuOpen(false);
  }, [pathname, hash]);

  // Home and the sections of the home page scroll. Other links open their page
  const openLink = (event, to) => {
    setIsMenuOpen(false);

    if (to === "/") {
      event.preventDefault();
      if (pathname !== "/" || hash) navigate("/");
      scrollToTop();
      return;
    }

    if (!to.startsWith("/#")) return;
    event.preventDefault();
    navigate(to);
    // From another page, useHashScroll scrolls once the home page is open
    if (pathname === "/") scrollToSectionWhenReady(to.slice(2));
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "border-b border-border/40 bg-background/80 shadow-sm backdrop-blur-md"
          : "border-b border-transparent bg-background/40 backdrop-blur-xs"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4 lg:px-8">
        <PublicHeaderLogo />
        <PublicHeaderNav onNavClick={openLink} />
        <PublicHeaderActions />

        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="flex size-10 items-center justify-center rounded-full border border-border/40 bg-muted/30 text-foreground transition-colors hover:bg-muted/60 md:hidden"
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <PublicHeaderMobileMenu isOpen={isMenuOpen} onNavClick={openLink} />
    </header>
  );
}

import { BRAND } from "@brand";
import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { LogoLink } from "@/components/site/LogoLink";
import { Button } from "@/components/ui/button";
import { companyContact } from "@/constants/shared/companyContact";
import { SOCIAL_PLATFORMS } from "@/constants/shared/socialPlatforms";
import { PUBLIC_NAV_LINKS } from "@/constants/site/nav";

const LINK_CLASS = "max-sm:py-3 text-muted-foreground hover:text-foreground hover:underline";

// The footer of the public website: logo, address, contact, links and social profiles
export function PublicFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 max-sm:gap-5 py-10 sm:px-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <FadeIn className="space-y-4">
          <LogoLink />
          <p className="max-w-sm leading-relaxed text-muted-foreground">{companyContact.address}</p>
        </FadeIn>
        <FadeIn as="nav" aria-label="Pages in the footer" className="flex flex-col items-start gap-3 max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-6 max-sm:gap-y-0">
          {PUBLIC_NAV_LINKS.map(({ label, to }) => (
            <Link key={to} to={to} className={LINK_CLASS}>
              {label}
            </Link>
          ))}
        </FadeIn>
        <FadeIn className="flex flex-col items-start gap-3 max-sm:gap-0">
          <a href={companyContact.emailHref} className={LINK_CLASS}>
            {companyContact.email}
          </a>
          <a href={companyContact.phoneHref} className={LINK_CLASS}>
            {companyContact.phone}
          </a>
          <SocialLinks />
        </FadeIn>
      </div>
      <FadeIn as="p" className="mx-auto max-w-6xl px-4 pb-8 text-xs text-muted-foreground sm:px-6">
        &copy; {new Date().getFullYear()} {BRAND.name}
      </FadeIn>
    </footer>
  );
}

// One button for each social profile we have
function SocialLinks() {
  return (
    <div className="flex gap-2 max-sm:mt-3 max-sm:gap-4">
      {SOCIAL_PLATFORMS.filter(({ key }) => BRAND.socials[key]).map(({ key, label, Icon }) => (
        <Button key={key} asChild variant="outline" size="icon-sm">
          <a href={BRAND.socials[key]} target="_blank" rel="noopener noreferrer" aria-label={`${BRAND.name} on ${label}`}>
            <Icon aria-hidden="true" />
          </a>
        </Button>
      ))}
    </div>
  );
}

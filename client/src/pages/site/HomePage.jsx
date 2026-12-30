import { BRAND } from "@brand";

import { HomeContact } from "@/components/site/home/HomeContact";
import { HomeHero } from "@/components/site/home/HomeHero";
import { HomePortal } from "@/components/site/home/HomePortal";
import { HomeServices } from "@/components/site/home/HomeServices";
import { HomeWorkSteps } from "@/components/site/home/HomeWorkSteps";
import { HOME_HERO } from "@/constants/site/home";
import { usePageInfo } from "@/hooks/site/usePageInfo";

// The home page of the public website. Its description for search engines is the one of index.html
export function HomePage() {
  usePageInfo(HOME_HERO.eyebrow);

  return (
    <>
      <link rel="canonical" href={`${BRAND.siteUrl}/`} />
      <HomeHero />
      <HomeServices />
      <HomeWorkSteps />
      <HomePortal />
      <HomeContact />
    </>
  );
}

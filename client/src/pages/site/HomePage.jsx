import { HomeContact } from "@/components/site/home/HomeContact";
import { HomeHero } from "@/components/site/home/HomeHero";
import { HomePortal } from "@/components/site/home/HomePortal";
import { HomeServices } from "@/components/site/home/HomeServices";
import { HomeWorkSteps } from "@/components/site/home/HomeWorkSteps";

// The home page of the public website. Its title and description for search engines are in index.html
export function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeServices />
      <HomeWorkSteps />
      <HomePortal />
      <HomeContact />
    </>
  );
}

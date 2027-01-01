import { MessageCircle, Users } from "lucide-react";
import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { ExampleCalendar } from "@/components/site/home/ExampleCalendar";
import { LogoRings } from "@/components/site/LogoRings";
import { Button } from "@/components/ui/button";
import { HOME_HERO } from "@/constants/site/home";

// The top of the home page: what the agency does, for whom, how to get in touch, and an example of a content calendar
export function HomeHero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-x-12 gap-y-16 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:pt-32 lg:pb-28">
      <div className="space-y-6">
        <FadeIn as="p" kind="heading" className="font-semibold text-primary">
          {HOME_HERO.eyebrow}
        </FadeIn>
        <FadeIn as="h1" kind="heading" className="text-4xl leading-[1.12] font-semibold tracking-tight text-balance sm:text-5xl">
          {HOME_HERO.title}
        </FadeIn>
        <FadeIn as="p" kind="heading" className="max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
          {HOME_HERO.text}
        </FadeIn>
        <FadeIn kind="heading" className="flex flex-wrap gap-3">
          <Button asChild variant="primary">
            <Link to="/#contact">
              <MessageCircle aria-hidden="true" />
              Get in touch
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/#services">See our services</Link>
          </Button>
        </FadeIn>
        <FadeIn as="p" kind="heading" className="flex max-w-xl gap-2 text-muted-foreground">
          <Users className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {HOME_HERO.audience}
        </FadeIn>
      </div>

      <FadeIn className="relative isolate mx-auto w-full max-w-md">
        <LogoRings className="-inset-x-[7%] top-1/2 -z-10 w-[114%] -translate-y-1/2" />
        <ExampleCalendar />
      </FadeIn>
    </section>
  );
}

import { BRAND } from "@brand";
import { MessageCircle } from "lucide-react";
import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { IconText } from "@/components/site/IconText";
import { LogoRings } from "@/components/site/LogoRings";
import { PublicSectionHeader } from "@/components/site/PublicSectionHeader";
import { Button } from "@/components/ui/button";
import { ABOUT_INTRO, ABOUT_TEXTS, ABOUT_VALUES } from "@/constants/site/about";
import { usePageInfo } from "@/hooks/site/usePageInfo";

// The About page of the public website: who the agency is, whom it helps, how it works and what it stands for
export function AboutPage() {
  usePageInfo("About", { description: ABOUT_INTRO.text });

  return (
    <>
      <link rel="canonical" href={`${BRAND.siteUrl}/about`} />
      <section className="relative isolate mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:pt-20 lg:pb-24">
        <div className="max-w-2xl space-y-6">
          <FadeIn as="h1" kind="heading" className="text-4xl leading-[1.12] font-semibold tracking-tight text-balance sm:text-5xl">
            {ABOUT_INTRO.title}
          </FadeIn>
          <FadeIn as="p" kind="heading" className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {ABOUT_INTRO.text}
          </FadeIn>
        </div>
        <FadeIn kind="heading" className="absolute inset-0 -z-10">
          <LogoRings className="top-1/2 right-6 hidden w-72 -translate-y-1/2 lg:block" />
        </FadeIn>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 sm:px-6 md:grid-cols-2">
        {ABOUT_TEXTS.map(({ title, text }) => (
          <FadeIn key={title} className="space-y-3 card-surface p-5 sm:p-7">
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="text-base leading-relaxed text-muted-foreground">{text}</p>
          </FadeIn>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <PublicSectionHeader title="What you can count on" />
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {ABOUT_VALUES.map((value) => (
            <IconText key={value.title} {...value} />
          ))}
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-14 sm:px-6">
          <FadeIn as="h2" className="text-2xl leading-tight font-semibold text-balance sm:text-3xl">
            Shall we talk about your brand?
          </FadeIn>
          <FadeIn>
            <Button asChild variant="outline">
              <Link to="/#contact">
                <MessageCircle aria-hidden="true" />
                Get in touch
              </Link>
            </Button>
          </FadeIn>
        </div>
      </section>
    </>
  );
}

import { Check } from "lucide-react";

import { FadeIn } from "@/components/shared/FadeIn";
import { PublicSectionHeader } from "@/components/site/PublicSectionHeader";
import { SERVICES } from "@/constants/site/services";

// "Services" on the home page: one card for each
export function HomeServices() {
  return (
    <section id="services" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-16 sm:px-6 lg:pb-20">
      <PublicSectionHeader title="What we do" text="Take one service, or leave all of it to us." />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICES.map(({ icon: Icon, title, text, items }) => (
          <FadeIn key={title} className="raised-card p-5">
            <span className="flex size-10 items-center justify-center rounded-lg raised-icon [--face:var(--primary)] text-primary-foreground">
              <Icon className="size-4.5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 section-title">{title}</h3>
            <p className="mt-1.5 leading-relaxed max-sm:text-pretty text-muted-foreground">{text}</p>
            <ul className="mt-4 space-y-2 border-t pt-4">
              {items.map((item) => (
                <li key={item} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}

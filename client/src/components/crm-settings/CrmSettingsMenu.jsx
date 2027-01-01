import { useId } from "react";

import { FadeIn } from "@/components/shared/FadeIn";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { cn } from "@/lib/utils";

// The list of sections: on the left on a computer, where it stays while the section scrolls, one field on a smaller screen
export function CrmSettingsMenu({ sections, activeId, onSelect }) {
  const indicatorId = useId();

  return (
    <>
      <FadeIn className="lg:hidden *:w-full *:max-w-none">
        <FilterSelect
          hasNameInside
          label="Section"
          value={activeId}
          options={sections.map(({ id, label }) => ({ value: id, label }))}
          onChange={onSelect}
        />
      </FadeIn>
      <FadeIn
        as="nav"
        aria-label="CRM settings sections"
        className="sticky top-6 hidden flex-col gap-0.5 self-start card-surface p-2 lg:flex"
      >
        {sections.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={id === activeId ? "page" : undefined}
            onClick={() => onSelect(id)}
            className={cn(
              "relative isolate flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary",
              id === activeId ? "font-semibold text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {id === activeId ? <SlidingTabIndicator id={indicatorId} className="raised-primary" /> : null}
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {label}
          </button>
        ))}
      </FadeIn>
    </>
  );
}

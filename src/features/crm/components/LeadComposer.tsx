import { useState } from "react";

import { LeadComposerCallForm } from "@/features/crm/components/LeadComposerCallForm";
import { LeadComposerMeetingForm } from "@/features/crm/components/LeadComposerMeetingForm";
import { LeadComposerNoteForm } from "@/features/crm/components/LeadComposerNoteForm";
import { LeadComposerTaskForm } from "@/features/crm/components/LeadComposerTaskForm";
import { COMPOSER_TABS } from "@/features/crm/constants/leadFormOptions";
import type { LeadComposerProps } from "@/features/crm/types/timelineComponents";
import type { LeadComposerTab } from "@/features/crm/types/timelineTypes";
import { cn } from "@/shared/lib/utils";

/** Note | Log call | Schedule meeting | Task. Converted leads only take notes (E3-S2). */
export function LeadComposer({ composer, defaultOwnerId, ownerOptions, memberOptions, notesOnly }: LeadComposerProps) {
  const [tab, setTab] = useState<LeadComposerTab>("note");
  const tabs = notesOnly ? COMPOSER_TABS.filter((item) => item.id === "note") : COMPOSER_TABS;
  const active = notesOnly ? "note" : tab;
  const shared = { defaultOwnerId, ownerOptions, isSaving: composer.isSaving };

  return (
    <section className="rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="mb-3 space-y-1">
        <h2 className="text-sm font-semibold text-foreground">Log activity</h2>
        <p className="text-xs text-muted-foreground">
          {notesOnly ? "Add a note to this converted lead." : "Capture what happened, then keep working the lead."}
        </p>
      </div>
      <div role="tablist" className="mb-4 flex gap-1 overflow-x-auto">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active === item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              "h-8 shrink-0 rounded-full px-3 text-sm font-medium transition-colors",
              active === item.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      {active === "note" ? <LeadComposerNoteForm isSaving={composer.isSaving} onSubmit={composer.addNote} /> : null}
      {active === "call" ? <LeadComposerCallForm {...shared} onSubmit={composer.logCall} /> : null}
      {active === "meeting" ? (
        <LeadComposerMeetingForm {...shared} memberOptions={memberOptions} onSubmit={composer.scheduleMeeting} />
      ) : null}
      {active === "task" ? <LeadComposerTaskForm {...shared} onSubmit={composer.addTask} /> : null}
    </section>
  );
}

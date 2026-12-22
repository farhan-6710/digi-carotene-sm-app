import { useState } from "react";

import { LeadComposerCallForm } from "@/components/crm/LeadComposerCallForm";
import { LeadComposerMeetingForm } from "@/components/crm/LeadComposerMeetingForm";
import { LeadComposerNoteForm } from "@/components/crm/LeadComposerNoteForm";
import { LeadComposerTaskForm } from "@/components/crm/LeadComposerTaskForm";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { COMPOSER_TABS } from "@/constants/crm/leadFormOptions";
import { TIMELINE_ICONS } from "@/constants/crm/leadTimeline";

/** Note | Log call | Schedule meeting | Task. Converted leads only take notes (E3-S2). */
export function LeadComposer({ composer, defaultOwnerId, ownerOptions, memberOptions, notesOnly }) {
  const [tab, setTab] = useState("note");
  const tabs = COMPOSER_TABS.map((item) => ({ ...item, icon: TIMELINE_ICONS[item.id] }));
  const active = notesOnly ? "note" : tab;
  const shared = { defaultOwnerId, ownerOptions, isSaving: composer.isSaving };

  return (
    <section className="rounded-xl border border-border bg-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5 sm:px-5">
        <h2 className="text-sm font-semibold text-foreground">Log activity</h2>
        {notesOnly ? (
          <p className="text-xs text-muted-foreground">Converted leads take notes only.</p>
        ) : (
          <SegmentedControl label="Activity type" items={tabs} value={active} onChange={setTab} size="sm" />
        )}
      </div>
      <div className="p-4 sm:p-5">
        {active === "note" ? <LeadComposerNoteForm isSaving={composer.isSaving} onSubmit={composer.addNote} /> : null}
        {active === "call" ? <LeadComposerCallForm {...shared} onSubmit={composer.logCall} /> : null}
        {active === "meeting" ? (
          <LeadComposerMeetingForm {...shared} memberOptions={memberOptions} onSubmit={composer.scheduleMeeting} />
        ) : null}
        {active === "task" ? <LeadComposerTaskForm {...shared} onSubmit={composer.addTask} /> : null}
      </div>
    </section>
  );
}

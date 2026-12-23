import { useState } from "react";

import { LeadComposerCallForm } from "@/components/crm/LeadComposerCallForm";
import { LeadComposerMeetingForm } from "@/components/crm/LeadComposerMeetingForm";
import { LeadComposerNoteForm } from "@/components/crm/LeadComposerNoteForm";
import { LeadComposerTaskForm } from "@/components/crm/LeadComposerTaskForm";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { COMPOSER_TABS } from "@/constants/crm/leadFormOptions";
import { TIMELINE_ICONS } from "@/constants/crm/leadTimeline";
import { useAuth } from "@/hooks/auth/useAuth";

const TABS = COMPOSER_TABS.map((item) => ({ ...item, icon: TIMELINE_ICONS[item.id] }));

// Adds a note, call, meeting or task to a lead. A converted lead only takes notes
export function LeadComposer({ lead }) {
  const { teamMemberId } = useAuth();
  const [tab, setTab] = useState("note");
  const notesOnly = Boolean(lead.converted_client_id);
  const activeTab = notesOnly ? "note" : tab;
  const defaultOwnerId = lead.owner_id ?? teamMemberId ?? "";

  return (
    <section className="rounded-xl border border-border bg-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5 sm:px-5">
        <h2 className="text-sm font-semibold text-foreground">Log activity</h2>
        {notesOnly ? (
          <p className="text-xs text-muted-foreground">Converted leads take notes only.</p>
        ) : (
          <SegmentedControl label="Activity type" items={TABS} value={activeTab} onChange={setTab} size="sm" />
        )}
      </div>
      <div className="p-4 sm:p-5">
        {activeTab === "note" ? <LeadComposerNoteForm leadId={lead.id} /> : null}
        {activeTab === "call" ? <LeadComposerCallForm leadId={lead.id} defaultOwnerId={defaultOwnerId} /> : null}
        {activeTab === "meeting" ? <LeadComposerMeetingForm leadId={lead.id} defaultOwnerId={defaultOwnerId} /> : null}
        {activeTab === "task" ? <LeadComposerTaskForm leadId={lead.id} defaultOwnerId={defaultOwnerId} /> : null}
      </div>
    </section>
  );
}

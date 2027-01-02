import { useState } from "react";

import { CloseActivityDialog } from "@/components/leads/CloseActivityDialog";
import { ConvertedLeadNotice } from "@/components/leads/ConvertedLeadNotice";
import { LeadDealCard } from "@/components/leads/LeadDealCard";
import { LeadHero } from "@/components/leads/LeadHero";
import { LeadNextStep } from "@/components/leads/LeadNextStep";
import { LeadOpenItem } from "@/components/leads/LeadOpenItem";
import { LeadPageForms } from "@/components/leads/LeadPageForms";
import { LeadTimeline } from "@/components/leads/LeadTimeline";
import { FadeIn } from "@/components/shared/FadeIn";
import { DetailColumns } from "@/components/shared/DetailColumns";
import { DetailsCard } from "@/components/shared/DetailsCard";
import { SectionCard } from "@/components/shared/SectionCard";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";
import { usePermission } from "@/hooks/shared/usePermission";
import { buildLeadDetails, missingLeadFields } from "@/utils/leads/leadDetails";
import { isOpenStage } from "@/utils/leads/leadStageRules";
import { openTimelineItems } from "@/utils/leads/leadTimelineDays";
import { buildLeadTimeline } from "@/utils/leads/leadTimeline";

// What else is planned with a lead, after the next step in the top card. Without onCloseItem they can only be read
function LeadOpenItems({ items, onCloseItem }) {
  return (
    <SectionCard title="Other open activities" count={items.length}>
      <ul className="divide-y">
        {items.map((item) => (
          <li key={item.id} className="py-3 first:pt-0 last:pb-0">
            <LeadOpenItem item={item} onDone={onCloseItem && (() => onCloseItem(item))} />
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

// What else is known about a lead. The empty fields stand together in one row, so the team knows what to ask
function LeadDetailsCard({ lead }) {
  const { picklistLabel } = useCrmSettings();
  const missing = missingLeadFields(lead, picklistLabel);
  const details = [
    ...buildLeadDetails(lead, picklistLabel),
    ...(missing.length > 0
      ? [{ label: "Missing details", value: <span className="text-muted-foreground">{missing.join(", ")}</span> }]
      : []),
  ];

  return <DetailsCard details={details} />;
}

// The page of a lead once it has loaded: who it is and the next step, then what happened, with the facts on the right.
// data is the lead with everything on its timeline. errorBanner: shown when it did not load again
export function LeadPageContent({ data, back, errorBanner }) {
  const { lead } = data;
  const { stageLabel } = useCrmSettings();
  const { memberName } = useCrmMembers();
  // What is open: log, followUp, meeting, task, edit, merge, convert, history, delete or null
  const [openPart, setOpenPart] = useState(null);
  // The open item that is about to be marked as done
  const [closingItem, setClosingItem] = useState(null);

  // A converted lead only takes notes
  const canUpdate = usePermission().can("leads.update", lead);
  const isConverted = Boolean(lead.converted_client_id);
  const canEdit = canUpdate && !isConverted;
  const entries = buildLeadTimeline(data, { stageLabel, memberName });
  const openItems = openTimelineItems(entries);
  // The top card shows the first item of an open lead as its next step
  const otherItems = isOpenStage(lead.stage) ? openItems.slice(1) : openItems;
  const closeItem = (entry) =>
    setClosingItem({
      kind: entry.kind,
      id: entry.refId,
      label: entry.title,
      result: data.meetings.find((meeting) => meeting.id === entry.refId)?.description,
    });

  return (
    <>
      <LeadHero
        lead={lead}
        canEdit={canEdit}
        back={back}
        onOpen={setOpenPart}
        nextStep={
          isConverted ? (
            <ConvertedLeadNotice lead={lead} />
          ) : (
            <LeadNextStep lead={lead} canEdit={canEdit} openItems={openItems} onOpen={setOpenPart} onCloseItem={closeItem} />
          )
        }
      />
      {errorBanner}
      <DetailColumns
        side={
          <>
            <LeadDealCard lead={lead} onEdit={canEdit ? () => setOpenPart("edit") : undefined} />
            <LeadDetailsCard lead={lead} />
          </>
        }
      >
        {otherItems.length > 0 && !isConverted ? (
          <FadeIn>
            <LeadOpenItems items={otherItems} onCloseItem={canEdit ? closeItem : undefined} />
          </FadeIn>
        ) : null}
        <LeadTimeline leadId={lead.id} entries={entries} canAddNote={canUpdate} canEdit={canEdit} onCloseEntry={closeItem} />
      </DetailColumns>

      <LeadPageForms data={data} openPart={openPart} onClose={() => setOpenPart(null)} />
      <CloseActivityDialog activity={closingItem} onClose={() => setClosingItem(null)} />
    </>
  );
}

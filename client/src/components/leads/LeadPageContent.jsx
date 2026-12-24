import { useState } from "react";

import { ConvertedLeadNotice } from "@/components/leads/ConvertedLeadNotice";
import { LeadDealCard } from "@/components/leads/LeadDealCard";
import { LeadDetailsCard } from "@/components/leads/LeadDetailsCard";
import { LeadNextStepCard } from "@/components/leads/LeadNextStepCard";
import { LeadPageForms } from "@/components/leads/LeadPageForms";
import { LeadMoreMenu } from "@/components/leads/LeadMoreMenu";
import { LeadTimeline } from "@/components/leads/LeadTimeline";
import { ContactButtons } from "@/components/shared/ContactButtons";
import { PageHeader } from "@/components/shared/PageHeader";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { buildLeadTimeline } from "@/utils/crm/leadTimelineUtils";

// The page of a lead once it has loaded: who it is, the next step, then what happened. data is the lead with everything
// on its timeline
export function LeadPageContent({ data, back }) {
  const { lead } = data;
  const { stageLabel, picklistLabel } = useCrmConfig();
  const { memberName } = useCrmMembers();
  // What is open: log, followUp, meeting, task, edit, merge, convert, history, delete or null
  const [openPart, setOpenPart] = useState(null);
  const [closingItem, setClosingItem] = useState(null);

  // A converted lead only takes notes
  const isConverted = Boolean(lead.converted_client_id);
  const entries = buildLeadTimeline(data, { stageLabel, memberName });
  const closeItem = (entry) =>
    setClosingItem({
      kind: entry.kind,
      id: entry.refId,
      label: entry.title,
      result: data.meetings.find((meeting) => meeting.id === entry.refId)?.description,
    });

  return (
    <>
      <div className="space-y-4">
        <PageHeader
          picture={<PersonAvatar name={lead.name} className="size-13 text-base" />}
          heading={lead.name}
          description={[lead.company, picklistLabel("city", lead.city)].filter(Boolean).join(" · ")}
          back={back}
          oneSmallAction
          actions={<LeadMoreMenu lead={lead} onOpen={setOpenPart} />}
        />
        <ContactButtons phone={lead.phone} email={lead.email} website={lead.website} />
      </div>
      {isConverted ? <ConvertedLeadNotice lead={lead} /> : null}

      {/* On a phone: the next step, the deal, the timeline, the details. The two columns are only there on a computer */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-6">
        <div className="contents lg:block lg:space-y-6">
          {isConverted ? null : (
            <LeadNextStepCard lead={lead} entries={entries} onOpen={setOpenPart} onCloseItem={closeItem} />
          )}
          <div className="max-lg:order-1">
            <LeadTimeline leadId={lead.id} entries={entries} canEdit={!isConverted} onCloseEntry={closeItem} />
          </div>
        </div>
        <div className="contents lg:block lg:space-y-6">
          <LeadDealCard lead={lead} />
          <div className="max-lg:order-2">
            <LeadDetailsCard lead={lead} onEdit={isConverted ? undefined : () => setOpenPart("edit")} />
          </div>
        </div>
      </div>

      <LeadPageForms
        data={data}
        openPart={openPart}
        onClose={() => setOpenPart(null)}
        closingItem={closingItem}
        onCloseItemEnd={() => setClosingItem(null)}
      />
    </>
  );
}

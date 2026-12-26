import { Pencil } from "lucide-react";

import { ConvertedLeadNotice } from "@/components/leads/ConvertedLeadNotice";
import { LeadMoreMenu } from "@/components/leads/LeadMoreMenu";
import { LeadNextStep } from "@/components/leads/LeadNextStep";
import { LeadStageField } from "@/components/leads/LeadStageField";
import { ContactButtons } from "@/components/shared/ContactButtons";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { RecordHero } from "@/components/shared/RecordHero";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { isLeadWaitingForMe } from "@/utils/crm/leadNextStepUtils";
import { daysInStage } from "@/utils/crm/leadStageUtils";

// The top card of a lead: who it is, how to reach them, the stage, and what to do next.
// canEdit: may change this lead. openItems: what is planned, soonest first. onOpen gets the name of the form to open, onCloseItem the item that is done
export function LeadHero({ lead, canEdit, openItems, back, onOpen, onCloseItem }) {
  const { teamMemberId } = useAuth();
  const { picklistLabel } = useCrmConfig();
  // A converted lead only takes notes
  const isConverted = Boolean(lead.converted_client_id);
  const days = daysInStage(lead.stage_changed_at);

  return (
    <RecordHero
      back={back}
      picture={<PersonAvatar name={lead.name} className="size-13 text-base" />}
      eyebrow={[lead.company, picklistLabel("city", lead.city)].filter(Boolean).join(" · ")}
      title={lead.name}
      actions={
        <>
          {canEdit ? (
            <Button type="button" variant="outline" onClick={() => onOpen("edit")}>
              <Pencil aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Edit</span>
            </Button>
          ) : null}
          <LeadMoreMenu lead={lead} onOpen={onOpen} />
        </>
      }
      needsYou={isLeadWaitingForMe(lead, teamMemberId)}
      nextStep={
        isConverted ? (
          <ConvertedLeadNotice lead={lead} />
        ) : (
          <LeadNextStep lead={lead} canEdit={canEdit} openItems={openItems} onOpen={onOpen} onCloseItem={onCloseItem} />
        )
      }
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 max-sm:w-full">
          <ContactButtons phone={lead.phone} email={lead.email} website={lead.website} />
        </div>
        <div className="w-full space-y-1.5 sm:w-72">
          <p className="text-xs text-muted-foreground">
            Stage, {days === 0 ? "since today" : `for ${days} day${days === 1 ? "" : "s"}`}
          </p>
          <LeadStageField lead={lead} canEdit={canEdit} />
        </div>
      </div>
    </RecordHero>
  );
}

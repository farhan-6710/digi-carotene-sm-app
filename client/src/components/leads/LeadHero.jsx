import { Combine, History, Pencil, Trash2 } from "lucide-react";

import { LeadStageField } from "@/components/leads/LeadStageField";
import { LeadStarButton } from "@/components/leads/LeadStarButton";
import { ContactButtons } from "@/components/shared/ContactButtons";
import { MoreMenu } from "@/components/shared/MoreMenu";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { DetailHero } from "@/components/shared/DetailHero";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { usePermission } from "@/hooks/shared/usePermission";
import { isLeadWaitingForMe } from "@/utils/leads/leadNextStep";
import { daysInStage } from "@/utils/leads/leadStageRules";

function getTimeInStage(days) {
  if (days === 0) return "since today";
  if (days === 1) return "for 1 day";
  return `for ${days} days`;
}

// The top card of a lead: who it is, how to reach them, the stage, and what to do next.
// canEdit: may change this lead. nextStep: the last row. onOpen gets the name of the form to open
export function LeadHero({ lead, canEdit, nextStep, back, onOpen }) {
  const { teamMemberId } = useAuth();
  const { picklistLabel } = useCrmSettings();
  const { can } = usePermission();

  // A converted lead can't be merged
  const canMerge = !lead.converted_client_id && can("leads.assign");
  const moreActions = [
    canMerge ? { label: "Merge with another lead", Icon: Combine, onSelect: () => onOpen("merge") } : null,
    { label: "History", Icon: History, onSelect: () => onOpen("history") },
    can("leads.delete", lead)
      ? { label: "Delete lead", Icon: Trash2, onSelect: () => onOpen("delete"), isDelete: true }
      : null,
  ];

  return (
    <DetailHero
      back={back}
      picture={<PersonAvatar name={lead.name} className="size-13 text-base" />}
      eyebrow={[lead.company, picklistLabel("city", lead.city)].filter(Boolean).join(" · ")}
      title={lead.name}
      actions={
        <>
          <LeadStarButton lead={lead} variant="outline" size="icon" />
          {canEdit ? (
            <Button type="button" variant="outline" onClick={() => onOpen("edit")}>
              <Pencil aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Edit</span>
            </Button>
          ) : null}
          <MoreMenu actions={moreActions} />
        </>
      }
      needsYou={isLeadWaitingForMe(lead, teamMemberId)}
      nextStep={nextStep}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 max-sm:w-full">
          <ContactButtons phone={lead.phone} email={lead.email} website={lead.website} />
        </div>
        <div className="w-full space-y-1.5 sm:w-72">
          <p className="text-xs text-muted-foreground">Stage, {getTimeInStage(daysInStage(lead.stage_changed_at))}</p>
          <LeadStageField lead={lead} canEdit={canEdit} />
        </div>
      </div>
    </DetailHero>
  );
}

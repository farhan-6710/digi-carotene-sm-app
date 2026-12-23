import { Link } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";
import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";
import { LeadContactActions } from "@/components/leads/LeadContactActions";
import { LeadDetailMetaFields } from "@/components/leads/LeadDetailMetaFields";
import { LeadIdentityLine } from "@/components/leads/LeadIdentityLine";
import { LeadMoreActions } from "@/components/leads/LeadMoreActions";
import { LeadStageLabel } from "@/components/leads/LeadStageLabel";
import { Button } from "@/components/ui/button";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { isSalesRole } from "@/utils/shared/salesRoleAccess";

// The top of the lead page: who it is, quick contact buttons, and the facts that change most.
// onOpenDialog gets the name of the dialog to open
export function LeadDetailHeader({ lead, onOpenDialog }) {
  const { teamRole } = useAuth();
  const converted = Boolean(lead.converted_client_id);
  const clientName = lead.converted_client?.client_name;
  const clientLink =
    lead.converted_client && !isSalesRole(teamRole) ? (
      <Link to={buildClientDetailPath(lead.converted_client.id)} className="font-medium underline">
        {clientName}
      </Link>
    ) : (
      <span className="font-medium">{clientName}</span>
    );

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      {converted && lead.converted_client ? (
        <p className="border-b border-border bg-primary/10 px-4 py-2 text-sm sm:px-5">
          Converted to {clientLink}. Only notes can be added now.
        </p>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-4 p-4 sm:p-5">
        <div className="flex min-w-0 items-start gap-3">
          <PersonAvatar name={lead.name} className="size-12 text-base" />
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="page-title">{lead.name}</h1>
              <LeadStageLabel stage={lead.stage} />
            </div>
            <LeadIdentityLine lead={lead} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <LeadContactActions lead={lead} />
          {lead.stage === "won" && !converted ? (
            <Button type="button" size="sm" onClick={() => onOpenDialog("convert")}>Convert to client</Button>
          ) : null}
          <LeadMoreActions lead={lead} onOpenDialog={onOpenDialog} />
        </div>
      </div>

      <LeadDetailMetaFields
        lead={lead}
        onEditFollowUp={converted ? undefined : () => onOpenDialog("followUp")}
      />
    </section>
  );
}

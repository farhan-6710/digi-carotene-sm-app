import { Link } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { buildClientDetailPath } from "@/features/clients-management/constants/routes";
import { LeadContactActions } from "@/features/crm/components/LeadContactActions";
import { LeadDetailMetaFields } from "@/features/crm/components/LeadDetailMetaFields";
import { LeadMoreActions } from "@/features/crm/components/LeadMoreActions";
import type { LeadDetailHeaderProps } from "@/features/crm/types/leadDetailComponents";
import { Button } from "@/shared/ui/button";
import { isSalesRole } from "@/shared/utils/salesRoleAccess";

/** Lead identity, contact actions, and the four fields sales people change most. */
export function LeadDetailHeader({
  lead,
  canReassign,
  canConvert,
  canMerge,
  canDelete,
  ownerOptions,
  onStage,
  onOwner,
  onEdit,
  onMerge,
  onHistory,
  onDelete,
  onConvert,
  onQuickAction,
  onEditFollowUp,
}: LeadDetailHeaderProps) {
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
    <div className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      {converted && lead.converted_client ? (
        <p className="rounded-lg bg-primary/10 px-3 py-2 text-sm">
          Converted to {clientLink}. Only notes can be added now.
        </p>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h1 className="truncate text-xl font-semibold tracking-tight sm:text-2xl">{lead.name}</h1>
          <p className="text-sm text-muted-foreground">
            {[lead.company || "No company", lead.phone_e164, lead.email].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <LeadContactActions lead={lead} onQuickAction={onQuickAction} />
          {canConvert ? (
            <Button type="button" size="sm" onClick={onConvert}>Convert</Button>
          ) : null}
          <LeadMoreActions
            converted={converted}
            canMerge={canMerge}
            canDelete={canDelete}
            onEdit={onEdit}
            onMerge={onMerge}
            onHistory={onHistory}
            onDelete={onDelete}
          />
        </div>
      </div>

      <LeadDetailMetaFields
        lead={lead}
        canReassign={canReassign}
        converted={converted}
        ownerOptions={ownerOptions}
        onStage={onStage}
        onOwner={onOwner}
        onEditFollowUp={converted ? undefined : onEditFollowUp}
      />
    </div>
  );
}

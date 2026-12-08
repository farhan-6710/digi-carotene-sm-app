import { Link } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { buildClientDetailPath } from "@/features/clients-management/constants/routes";
import { LeadContactActions } from "@/features/crm/components/LeadContactActions";
import { LeadDetailMetaFields } from "@/features/crm/components/LeadDetailMetaFields";
import { LeadIdentityLine } from "@/features/crm/components/LeadIdentityLine";
import { LeadMoreActions } from "@/features/crm/components/LeadMoreActions";
import { LeadStageBadge } from "@/features/crm/components/LeadStageBadge";
import type { LeadDetailHeaderProps } from "@/features/crm/types/leadDetailComponents";
import { Button } from "@/shared/ui/button";
import { MemberInitialsAvatar } from "@/shared/components/MemberInitialsAvatar";
import { isSalesRole } from "@/shared/utils/salesRoleAccess";

/** Lead identity, quick contact actions, and a strip of the key facts sales people change most. */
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
    <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      {converted && lead.converted_client ? (
        <p className="border-b border-border bg-primary/10 px-4 py-2 text-sm sm:px-5">
          Converted to {clientLink}. Only notes can be added now.
        </p>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-4 p-4 sm:p-5">
        <div className="flex min-w-0 items-start gap-3">
          <MemberInitialsAvatar name={lead.name} size="md" className="size-12 text-base" />
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-semibold tracking-tight sm:text-2xl">{lead.name}</h1>
              <LeadStageBadge stage={lead.stage} />
            </div>
            <LeadIdentityLine lead={lead} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <LeadContactActions lead={lead} />
          {canConvert ? (
            <Button type="button" size="sm" onClick={onConvert}>Convert to client</Button>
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
    </section>
  );
}

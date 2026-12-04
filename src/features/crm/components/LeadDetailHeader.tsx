import { Link } from "react-router";
import { Mail, MessageCircle, MoreHorizontal, Phone } from "lucide-react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { buildClientDetailPath } from "@/features/clients-management/constants/routes";
import { LeadDetailMetaFields } from "@/features/crm/components/LeadDetailMetaFields";
import type { Lead, LeadStage } from "@/features/crm/types/types";
import { whatsAppUrl } from "@/features/crm/utils/leadPhoneUtils";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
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
}: {
  lead: Lead;
  canReassign: boolean;
  canConvert: boolean;
  canMerge: boolean;
  canDelete: boolean;
  ownerOptions: { value: string; label: string }[];
  onStage: (stage: LeadStage) => void;
  onOwner: (ownerId: string) => void;
  onEdit: () => void;
  onMerge: () => void;
  onHistory: () => void;
  onDelete: () => void;
  onConvert: () => void;
  onQuickAction: (channel: "Call" | "WhatsApp") => void;
  onEditFollowUp?: () => void;
}) {
  const { teamRole } = useAuth();
  const converted = Boolean(lead.converted_client_id);
  const phone = lead.phone_e164;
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
            {[lead.company || "No company", phone, lead.email].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {phone ? (
            <Button asChild size="sm" variant="outline">
              <a href={`tel:${phone}`} onClick={() => onQuickAction("Call")}>
                <Phone className="size-3.5" /> Call
              </a>
            </Button>
          ) : null}
          {phone ? (
            <Button asChild size="sm" variant="outline">
              <a href={whatsAppUrl(phone)} target="_blank" rel="noreferrer" onClick={() => onQuickAction("WhatsApp")}>
                <MessageCircle className="size-3.5" /> WhatsApp
              </a>
            </Button>
          ) : null}
          {lead.email ? (
            <Button asChild size="sm" variant="outline">
              <a href={`mailto:${lead.email}`}>
                <Mail className="size-3.5" /> Email
              </a>
            </Button>
          ) : null}
          {canConvert ? (
            <Button type="button" size="sm" onClick={onConvert}>Convert</Button>
          ) : null}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" size="icon-sm" variant="outline" aria-label="More actions">
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {!converted ? <DropdownMenuItem onClick={onEdit}>Edit details</DropdownMenuItem> : null}
              {canMerge ? <DropdownMenuItem onClick={onMerge}>Merge with…</DropdownMenuItem> : null}
              <DropdownMenuItem onClick={onHistory}>View history</DropdownMenuItem>
              {canDelete ? <DropdownMenuItem onClick={onDelete}>Remove lead</DropdownMenuItem> : null}
            </DropdownMenuContent>
          </DropdownMenu>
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

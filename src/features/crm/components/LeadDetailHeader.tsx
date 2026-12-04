import { Link } from "react-router";
import { Mail, MessageCircle, MoreHorizontal, Phone } from "lucide-react";

import { buildClientDetailPath } from "@/features/clients-management/constants/routes";
import { LeadStageBadge } from "@/features/crm/components/LeadStageBadge";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { Lead, LeadStage } from "@/features/crm/types/types";
import { daysInStage } from "@/features/crm/utils/leadStageUtils";
import { formatIstDateTime, isPastDue } from "@/features/crm/utils/leadListFormatUtils";
import { whatsAppUrl } from "@/features/crm/utils/leadPhoneUtils";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

const HEADER_SELECT = "h-9 w-auto min-w-36 rounded-lg";
const UNASSIGNED = "unassigned";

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
}) {
  const { stages } = useCrmConfig();
  const converted = Boolean(lead.converted_client_id);
  const phone = lead.phone_e164;
  const ownerChoices =
    lead.owner_id && !ownerOptions.some((option) => option.value === lead.owner_id)
      ? [{ value: lead.owner_id, label: lead.owner?.member_name ?? "Owner" }, ...ownerOptions]
      : ownerOptions;

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4">
      {converted && lead.converted_client ? (
        <p className="rounded-lg bg-primary/10 px-3 py-2 text-sm">
          Converted to{" "}
          <Link to={buildClientDetailPath(lead.converted_client.id)} className="font-medium underline">
            {lead.converted_client.client_name}
          </Link>
          . Only notes can be added now.
        </p>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{lead.name}</h1>
          <p className="text-sm text-muted-foreground">{lead.company || "No company"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {phone ? (
            <Button asChild size="sm" variant="outline" className="min-h-10">
              <a href={`tel:${phone}`} onClick={() => onQuickAction("Call")}><Phone className="size-4" /> Call</a>
            </Button>
          ) : null}
          {phone ? (
            <Button asChild size="sm" variant="outline" className="min-h-10">
              <a href={whatsAppUrl(phone)} target="_blank" rel="noreferrer" onClick={() => onQuickAction("WhatsApp")}>
                <MessageCircle className="size-4" /> WhatsApp
              </a>
            </Button>
          ) : null}
          {lead.email ? (
            <Button asChild size="sm" variant="outline" className="min-h-10">
              <a href={`mailto:${lead.email}`}><Mail className="size-4" /> Email</a>
            </Button>
          ) : null}
          {canConvert ? (
            <Button type="button" size="sm" className="min-h-10" onClick={onConvert}>Convert</Button>
          ) : null}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" size="sm" variant="outline" className="min-h-10" aria-label="More actions">
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {!converted ? <DropdownMenuItem onClick={onEdit}>Edit</DropdownMenuItem> : null}
              {canMerge ? <DropdownMenuItem onClick={onMerge}>Merge with…</DropdownMenuItem> : null}
              <DropdownMenuItem onClick={onHistory}>History</DropdownMenuItem>
              {canDelete ? <DropdownMenuItem onClick={onDelete}>Remove lead</DropdownMenuItem> : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {converted ? (
          <LeadStageBadge stage={lead.stage} />
        ) : (
          <Select value={lead.stage} onValueChange={(value) => onStage(value as LeadStage)}>
            <SelectTrigger className={HEADER_SELECT} aria-label="Stage">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {stages.map((stage) => (
                <SelectItem key={stage.key} value={stage.key}>
                  {stage.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {canReassign && !converted ? (
          <Select
            value={lead.owner_id ?? UNASSIGNED}
            onValueChange={(ownerId) => {
              if (ownerId !== UNASSIGNED) onOwner(ownerId);
            }}
          >
            <SelectTrigger className={HEADER_SELECT} aria-label="Owner">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {lead.owner_id ? null : <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>}
              {ownerChoices
                .filter((option) => option.value)
                .map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        ) : (
          <span>{lead.owner?.member_name ?? "Unassigned"}</span>
        )}
        <span className={isPastDue(lead.next_follow_up_at) ? "text-destructive" : "text-muted-foreground"}>
          {lead.next_follow_up_at ? `Follow-up ${formatIstDateTime(lead.next_follow_up_at)}` : "No follow-up"}
        </span>
        <span className="text-muted-foreground">{daysInStage(lead.stage_changed_at)} days in stage</span>
      </div>
    </div>
  );
}

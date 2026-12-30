import { useState } from "react";
import { CalendarPlus, CircleDashed, FileSignature, Funnel, KeyRound, Mail, Pencil, Plus, UserRound, UsersRound, Wallet } from "lucide-react";

import { InviteClientDialog } from "@/components/clients/InviteClientDialog";
import { DetailsCard } from "@/components/shared/DetailsCard";
import { Button } from "@/components/ui/button";
import { getMissingFacts, getPortalAccess } from "@/utils/clients/clientStatus";
import { formatDate } from "@/utils/shared/formatDate";
import { formatInr } from "@/utils/shared/formatInr";

// The quiet facts of a client: portal access with the button to invite them, contract and contacts.
// What is not filled in stands together in one row, with a button for who may fill it in
export function ClientDetailsCard({ client, canEdit, onEdit }) {
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const portal = getPortalAccess(client);
  const missing = getMissingFacts(client);

  let portalAction = null;
  if (canEdit && client.is_active) {
    portalAction = client.email ? (
      <Button type="button" variant="outline" size="sm" onClick={() => setIsInviteOpen(true)}>
        <Mail className="max-sm:hidden" aria-hidden="true" />
        Invite to portal
      </Button>
    ) : (
      <Button type="button" variant="outline" size="sm" onClick={onEdit}>
        <Plus aria-hidden="true" />
        Add email
      </Button>
    );
  }

  const details = [
    { label: "Portal access", value: portal.label, hint: portal.hint, action: portalAction, icon: KeyRound },
    client.retainer_monthly !== null && {
      label: "Monthly retainer",
      value: `${formatInr(client.retainer_monthly)} a month`,
      icon: Wallet,
    },
    client.contract_start && { label: "Contract start", value: formatDate(client.contract_start), icon: FileSignature },
    client.primary_contact_name && { label: "Contact person", value: client.primary_contact_name, icon: UserRound },
    (client.secondary_contact_name || client.secondary_mobile_number) && {
      label: "Second contact person",
      value: client.secondary_contact_name || "No name",
      hint: client.secondary_mobile_number ? (
        <a href={`tel:${client.secondary_mobile_number}`} className="text-primary hover:underline">
          {client.secondary_mobile_number}
        </a>
      ) : null,
      icon: UsersRound,
    },
    { label: "Added", value: formatDate(client.created_at), icon: CalendarPlus },
    // With access to the CRM the lead has its own card, "Sales history"
    client.source_lead_id && !client.source_lead && { label: "Source", value: "A lead", icon: Funnel },
    canEdit && missing.length > 0 && {
      label: "Missing details",
      value: <span className="block text-muted-foreground first-letter:uppercase">{missing.join(", ")}</span>,
      action: (
        <Button type="button" variant="outline" size="sm" onClick={onEdit}>
          <Pencil aria-hidden="true" />
          Fill in
        </Button>
      ),
      icon: CircleDashed,
    },
  ].filter(Boolean);

  return (
    <>
      <DetailsCard title="Account" details={details} />
      <InviteClientDialog client={client} open={isInviteOpen} onOpenChange={setIsInviteOpen} />
    </>
  );
}

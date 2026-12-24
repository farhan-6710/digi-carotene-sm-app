import { useState } from "react";
import { CalendarSync, KeyRound, Mail, Plus, UserRound, Wallet } from "lucide-react";

import { InviteClientDialog } from "@/components/clients/InviteClientDialog";
import { RenewalHint } from "@/components/clients/RenewalHint";
import { DetailsCard } from "@/components/shared/DetailsCard";
import { Button } from "@/components/ui/button";
import { formatClientDate, getPortalAccess } from "@/utils/clients/clientAccountUtils";
import { formatRupees } from "@/utils/settings/auditLogUtils";

// The "Account" card of a client: owner, retainer, renewal and portal access, with the button to invite them
export function ClientAccountCard({ client, canEdit, onEdit }) {
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const portal = getPortalAccess(client);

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

  return (
    <>
      <DetailsCard
        title="Account"
        details={[
          { label: "Account owner", value: client.account_owner?.member_name ?? "Nobody yet", icon: UserRound },
          { label: "Monthly retainer", value: formatRupees(client.retainer_monthly), icon: Wallet },
          {
            label: "Renewal",
            value: formatClientDate(client.renewal_date),
            hint: <RenewalHint client={client} />,
            icon: CalendarSync,
          },
          { label: "Portal access", value: portal.label, hint: portal.hint, action: portalAction, icon: KeyRound },
        ]}
      />
      <InviteClientDialog client={client} open={isInviteOpen} onOpenChange={setIsInviteOpen} />
    </>
  );
}

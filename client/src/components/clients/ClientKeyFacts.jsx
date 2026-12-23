import { useState } from "react";
import { Mail, Plus } from "lucide-react";

import { InviteClientDialog } from "@/components/clients/InviteClientDialog";
import { KeyFacts } from "@/components/shared/KeyFacts";
import { RenewalHint } from "@/components/clients/RenewalHint";
import { Button } from "@/components/ui/button";
import { formatClientDate, getPortalAccess } from "@/utils/clients/clientAccountUtils";
import { formatRupees } from "@/utils/settings/auditLogUtils";

// How a client stands: owner, retainer, renewal and portal access, with the button to invite them
export function ClientKeyFacts({ client, canEdit, onEdit }) {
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
      <KeyFacts
        facts={[
          { label: "Account owner", value: client.account_owner?.member_name ?? "Nobody yet" },
          { label: "Monthly retainer", value: formatRupees(client.retainer_monthly) },
          { label: "Renewal", value: formatClientDate(client.renewal_date), hint: <RenewalHint client={client} /> },
          { label: "Portal access", value: portal.label, hint: portal.hint, action: portalAction },
        ]}
      />
      <InviteClientDialog client={client} open={isInviteOpen} onOpenChange={setIsInviteOpen} />
    </>
  );
}

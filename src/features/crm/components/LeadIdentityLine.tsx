import { Building2, Globe, Mail, MapPin, Phone } from "lucide-react";

import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadIdentityLineProps } from "@/features/crm/types/leadDetailComponents";
import { formatPhone } from "@/features/crm/utils/leadPhoneUtils";

/** Company, city, phone and email under the lead name; blank ones are skipped. */
export function LeadIdentityLine({ lead }: LeadIdentityLineProps) {
  const { picklistLabel } = useCrmConfig();
  const items = [
    { id: "company", icon: Building2, text: lead.company },
    { id: "city", icon: MapPin, text: picklistLabel("city", lead.city) },
    { id: "phone", icon: Phone, text: formatPhone(lead.phone) },
    { id: "email", icon: Mail, text: lead.email },
    { id: "website", icon: Globe, text: lead.website },
  ].filter((item) => item.text);

  if (items.length === 0) return <p className="text-sm text-muted-foreground">No contact details yet</p>;
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
      {items.map(({ id, icon: Icon, text }) => (
        <li key={id} className="flex min-w-0 items-center gap-1.5">
          <Icon className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{text}</span>
        </li>
      ))}
    </ul>
  );
}

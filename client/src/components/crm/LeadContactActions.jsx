import { Mail, MessageCircle, Phone } from "lucide-react";

import { whatsAppUrl } from "@/utils/crm/leadPhoneUtils";
import { Button } from "@/components/ui/button";

/** Call, WhatsApp and Email links. Log the call yourself from the composer. */
export function LeadContactActions({ lead }) {
  const phone = lead.phone_e164;
  return (
    <>
      {phone ? (
        <Button asChild size="sm" variant="outline">
          <a href={`tel:${phone}`}>
            <Phone className="size-3.5" /> Call
          </a>
        </Button>
      ) : null}
      {phone ? (
        <Button asChild size="sm" variant="outline">
          <a href={whatsAppUrl(phone)} target="_blank" rel="noreferrer">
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
    </>
  );
}

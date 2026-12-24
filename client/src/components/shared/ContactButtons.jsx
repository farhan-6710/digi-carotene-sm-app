import { Globe, Mail, MessageCircle, Phone } from "lucide-react";

import { FadeIn } from "@/components/shared/FadeIn";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatPhone, toE164, whatsAppUrl } from "@/utils/crm/leadPhoneUtils";
import { toExternalUrl } from "@/utils/shared/externalUrl";

// How to reach a lead, client or team member: the number, WhatsApp, the email and the website, each one click away.
// On a phone the number and WhatsApp share a row
export function ContactButtons({ phone, email, website }) {
  // Such as "+919876543210", which WhatsApp needs. Null when the number is not complete
  const phoneE164 = toE164(phone);
  const contacts = [
    phone && { id: "phone", Icon: Phone, text: formatPhone(phone), href: `tel:${phoneE164 ?? phone}` },
    phoneE164 && { id: "whatsapp", Icon: MessageCircle, text: "WhatsApp", href: whatsAppUrl(phoneE164), isExternal: true },
    email && { id: "email", Icon: Mail, text: email, href: `mailto:${email}` },
    website && { id: "website", Icon: Globe, text: website, href: toExternalUrl(website), isExternal: true },
  ].filter(Boolean);

  if (contacts.length === 0) {
    return (
      <FadeIn as="p" kind="heading" className="text-muted-foreground">
        No phone number or email yet.
      </FadeIn>
    );
  }
  return (
    <FadeIn as="ul" kind="heading" className="grid grid-cols-[max-content_minmax(0,1fr)] gap-2 sm:flex sm:flex-wrap">
      {contacts.map(({ id, Icon, text, href, isExternal }) => (
        <li key={id} className={cn("max-w-full", !(phoneE164 && ["phone", "whatsapp"].includes(id)) && "max-sm:col-span-2")}>
          <Button asChild variant="outline" className="max-w-full max-sm:w-full">
            <a href={href} {...(isExternal ? { target: "_blank", rel: "noreferrer" } : {})}>
              <Icon aria-hidden="true" />
              <span className="truncate">{text}</span>
            </a>
          </Button>
        </li>
      ))}
    </FadeIn>
  );
}

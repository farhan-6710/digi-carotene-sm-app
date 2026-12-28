import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { companyContact } from "@/constants/shared/companyContact";

// Ways to reach the agency. With canCopy there is a button to copy the value
export const CONTACT_DETAILS = [
  { icon: Mail, label: "Email", value: companyContact.email, href: companyContact.emailHref, canCopy: true },
  { icon: Phone, label: "Phone", value: companyContact.phone, href: companyContact.phoneHref, canCopy: true },
  { icon: MessageCircle, label: "WhatsApp", value: companyContact.whatsApp, href: companyContact.whatsAppHref, canCopy: true },
  { icon: MapPin, label: "Office", value: companyContact.address, canCopy: true },
  { icon: Clock, label: "Opening hours", value: companyContact.hours },
];

export const CONTACT_TOPICS = ["Working together", "A question about a service", "Access to the client portal", "Partnership"];

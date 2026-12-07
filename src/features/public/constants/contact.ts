import type { ContactDetailItem } from "@/features/public/types/types";
import { BRAND } from "@/shared/constants/brand";
import { companyContact } from "@/shared/constants/companyContact";

export const contactSectionContent = {
  badge: "Get In Touch",
  title: "Let's build something great together",
  description: `Ready to grow with ${BRAND.name}? Tell us about your brand and our team will respond within 24 hours.`,
} as const;

export const contactDetails: ContactDetailItem[] = [
  {
    id: "email",
    label: "Email Us",
    value: companyContact.email,
    href: companyContact.emailHref,
    icon: "Mail",
  },
  {
    id: "phone",
    label: "Call Us",
    value: companyContact.phone,
    href: companyContact.phoneHref,
    icon: "Phone",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    value: companyContact.whatsApp,
    href: companyContact.whatsAppHref,
    icon: "MessageCircle",
  },
  {
    id: "office",
    label: "Our Office",
    value: companyContact.address,
    icon: "MapPin",
  },
  {
    id: "hours",
    label: "Office Hours",
    value: companyContact.hours,
    icon: "Clock",
  },
];

export const CONTACT_FORM_DEFAULTS = {
  name: "",
  email: "",
  subject: "General Inquiry",
  message: "",
} as const;

export const contactSubjectOptions = [
  "General Inquiry",
  "Services Inquiry",
  "Client Portal Access",
  "Partnership",
] as const;

export const CONTACT_FORM_SUCCESS_MESSAGE =
  `Opening your email app to send the message to ${BRAND.name}…`;

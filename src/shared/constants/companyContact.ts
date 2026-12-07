import { BRAND } from "@/shared/constants/brand";

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/** Contact details derived from `BRAND.contact` / `BRAND.siteUrl`. */
export const companyContact = {
  phone: BRAND.contact.phone,
  phoneHref: `tel:+${digitsOnly(BRAND.contact.phone)}`,
  whatsApp: BRAND.contact.whatsApp,
  whatsAppHref: `https://wa.me/${digitsOnly(BRAND.contact.whatsApp)}`,
  email: BRAND.contact.email,
  emailHref: `mailto:${BRAND.contact.email}`,
  address: BRAND.contact.address,
  hours: BRAND.contact.hours,
  domain: new URL(BRAND.siteUrl).host,
} as const;

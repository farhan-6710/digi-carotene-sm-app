import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";
import { BRAND } from "@/constants/shared/brand";

export const footerCompanyLinks = [
  { label: "Home", to: "/" },
  { label: "About Us", to: "/about" },
  { label: "Services", to: "/#services" },
  { label: "Contact Us", to: "/#contact" },
];

export const footerPortalLinks = [
  { label: "Dashboard", to: buildAuthUrl(AUTH_FORM_TYPES.login) },
];

export const socialLinks = [
  { platform: "facebook", href: BRAND.socials.facebook, label: "Facebook" },
  { platform: "instagram", href: BRAND.socials.instagram, label: "Instagram" },
  { platform: "linkedin", href: BRAND.socials.linkedin, label: "LinkedIn" },
];

import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";

export const publicNavLinks = [
  { label: "Home", to: "/" },
  { label: "Services", to: "/#services" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/#contact" },
];

export const AUTH_DASHBOARD_LINK = {
  label: "Dashboard",
  to: buildAuthUrl(AUTH_FORM_TYPES.login),
};

export const HEADER_SCROLL_THRESHOLD_PX = 20;

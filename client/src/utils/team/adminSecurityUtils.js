import { COMPANY_EMAIL_DOMAINS } from "@/constants/team/adminSecurity";

function isCompanyEmail(email) {
  const domain = email.trim().toLowerCase().split("@")[1] ?? "";
  return COMPANY_EMAIL_DOMAINS.includes(domain);
}

// Admins whose email is not on the company domain.
export function isFlaggedAdmin(member) {
  return Boolean(member.role?.is_admin) && !isCompanyEmail(member.email);
}

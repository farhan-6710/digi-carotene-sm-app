import { COMPANY_EMAIL_DOMAINS } from "@/features/team-management/constants/adminSecurity";

function isCompanyEmail(email) {
  const domain = email.trim().toLowerCase().split("@")[1] ?? "";
  return COMPANY_EMAIL_DOMAINS.includes(domain);
}

/** Admins whose email is not on the company domain. */
export function isFlaggedAdmin(member) {
  return member.team_role === "admin" && !isCompanyEmail(member.email);
}

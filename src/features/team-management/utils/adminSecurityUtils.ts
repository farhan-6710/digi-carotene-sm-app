import { COMPANY_EMAIL_DOMAINS } from "@/features/team-management/constants/adminSecurity";
import type { TeamMember } from "@/features/team-management/types/types";

export function isCompanyEmail(email: string): boolean {
  const domain = email.trim().toLowerCase().split("@")[1] ?? "";
  return COMPANY_EMAIL_DOMAINS.includes(domain);
}

/** Admins whose email is not on the company domain. */
export function isFlaggedAdmin(member: TeamMember): boolean {
  return member.team_role === "admin" && !isCompanyEmail(member.email);
}

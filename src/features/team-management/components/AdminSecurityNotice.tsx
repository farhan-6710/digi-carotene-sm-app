import { ShieldAlert, ShieldCheck } from "lucide-react";

import { COMPANY_EMAIL_DOMAINS } from "@/features/team-management/constants/adminSecurity";
import { useOwnMfaStatus } from "@/features/team-management/hooks/useOwnMfaStatus";
import type { AdminSecurityNoticeProps } from "@/features/team-management/types/components";
import { isFlaggedAdmin } from "@/features/team-management/utils/adminSecurityUtils";

/** Spec E7-S1: admins need a company-domain email and 2FA. */
export function AdminSecurityNotice({ members }: AdminSecurityNoticeProps) {
  const flagged = members.filter(isFlaggedAdmin);
  const mfa = useOwnMfaStatus();
  const domains = COMPANY_EMAIL_DOMAINS.map((domain) => `@${domain}`).join(" or ");

  return (
    <div className="space-y-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm shadow-sm sm:px-6">
      <p className="font-semibold text-foreground">Admin security</p>
      {flagged.length > 0 ? (
        <p className="flex items-start gap-2 text-amber-700 dark:text-amber-300">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          <span>
            {flagged.length} admin{flagged.length === 1 ? "" : "s"} not on {domains}:{" "}
            {flagged.map((member) => member.member_name).join(", ")}. Change their email or role.
          </span>
        </p>
      ) : (
        <p className="flex items-start gap-2 text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          All admins use a company email ({domains}).
        </p>
      )}
      {mfa.isLoading ? null : (
        <p className="text-muted-foreground">
          Your 2FA:{" "}
          {mfa.error ? (
            <button type="button" className="text-primary underline" onClick={() => void mfa.reload()}>
              couldn’t check — retry
            </button>
          ) : mfa.mfaEnabled ? (
            <span className="text-emerald-700 dark:text-emerald-300">enabled</span>
          ) : (
            <span className="text-amber-700 dark:text-amber-300">not enabled</span>
          )}
          . Other admins’ 2FA can only be checked in the Supabase dashboard (Authentication → Users).
        </p>
      )}
    </div>
  );
}

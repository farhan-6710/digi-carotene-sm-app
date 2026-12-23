import { useQuery } from "@tanstack/react-query";
import { ShieldAlert, ShieldCheck } from "lucide-react";

import { COMPANY_EMAIL_DOMAINS } from "@/constants/team/adminSecurity";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchUser } from "@/services/auth/authService";
import { isFlaggedAdmin } from "@/utils/team/adminSecurityUtils";

// Warns about admins without a company email, and reminds them of two-step sign-in
export function AdminSecurityNotice({ members }) {
  const flagged = members.filter(isFlaggedAdmin);
  // Fetch the user's own 2FA status. That of other users is only in the Supabase dashboard
  const user = useQuery({ queryKey: QUERY_KEYS.USER, queryFn: fetchUser });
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
      {user.isPending ? null : (
        <p className="text-muted-foreground">
          Your 2FA:{" "}
          {user.isLoadingError ? (
            <button type="button" className="text-primary underline" onClick={() => void user.refetch()}>
              couldn’t check — retry
            </button>
          ) : user.data.has_mfa ? (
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

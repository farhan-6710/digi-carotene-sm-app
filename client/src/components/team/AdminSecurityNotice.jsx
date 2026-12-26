import { useQuery } from "@tanstack/react-query";
import { ShieldAlert, ShieldCheck } from "lucide-react";

import { FadeIn } from "@/components/shared/FadeIn";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { COMPANY_EMAIL_DOMAINS } from "@/constants/team/adminSecurity";
import { fetchUser } from "@/services/auth/authService";
import { isFlaggedAdmin } from "@/utils/team/adminSecurityUtils";

// One line with a shield: green when it is fine, orange when somebody has to act
function SecurityLine({ isFine, children }) {
  const Icon = isFine ? ShieldCheck : ShieldAlert;
  return (
    <li className="flex items-start gap-2.5">
      <Icon
        className={`mt-0.5 size-4 shrink-0 ${isFine ? "text-status-done" : "text-attention-text"}`}
        aria-hidden="true"
      />
      <span>{children}</span>
    </li>
  );
}

// Names the admins without a company email, and says if the user's own two-step sign-in is on
export function AdminSecurityNotice({ members }) {
  const flagged = members.filter(isFlaggedAdmin);
  const names = new Intl.ListFormat("en").format(flagged.map((member) => member.member_name));
  const domains = COMPANY_EMAIL_DOMAINS.map((domain) => `@${domain}`).join(" or ");

  // Fetch the user's own two-step sign-in. That of other users is only in the Supabase dashboard
  const user = useQuery({ queryKey: QUERY_KEYS.USER, queryFn: fetchUser });

  return (
    <FadeIn as="section" className="space-y-3 raised-card px-4 py-4 sm:px-5">
      <h2 className="section-title">Admin security</h2>
      <ul className="space-y-2">
        <SecurityLine isFine={flagged.length === 0}>
          {flagged.length === 0
            ? "Every admin uses a company email."
            : `${names} ${flagged.length === 1 ? "is an admin" : "are admins"} without a company email (${domains}). Change the email or the role.`}
        </SecurityLine>
        {user.data ? (
          <SecurityLine isFine={user.data.has_mfa}>
            Your two-step sign-in (2FA) is {user.data.has_mfa ? "on" : "off"}.
          </SecurityLine>
        ) : null}
        {user.isLoadingError ? (
          <SecurityLine isFine={false}>
            Your two-step sign-in could not be checked.{" "}
            <Button type="button" variant="link" size="inline" onClick={() => void user.refetch()}>Try again</Button>
          </SecurityLine>
        ) : null}
      </ul>
      <p className="text-xs text-muted-foreground">
        For other admins, check it in the Supabase dashboard, under Authentication, Users.
      </p>
    </FadeIn>
  );
}

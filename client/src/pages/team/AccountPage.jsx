import { UserRound } from "lucide-react";
import { Link } from "react-router";

import { AccountPersonCard } from "@/components/account/AccountPersonCard";
import { AccountWork } from "@/components/account/AccountWork";
import { SignInCard } from "@/components/account/SignInCard";
import { SignOutButton } from "@/components/account/SignOutButton";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { buildTeamMemberDetailPath } from "@/constants/routes/teamMembersRoutes";
import { TEAM_MEMBER_ROLE_HINTS } from "@/constants/team/teamMemberRoles";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermissions } from "@/hooks/shared/usePermissions";

// The account of a team member: who they are, what they work on now and how they sign in
export function AccountPage() {
  const { teamRole, teamMemberId } = useAuth();
  const { can } = usePermissions();

  return (
    <PageLayout
      heading="Account"
      description="Your role, your work and how you sign in."
      actions={<SignOutButton />}
    >
      <AccountPersonCard about={TEAM_MEMBER_ROLE_HINTS[teamRole]}>
        {can("team.read") ? (
          <Button asChild variant="outline">
            <Link to={buildTeamMemberDetailPath(teamMemberId)}>
              <UserRound aria-hidden="true" />
              Your team page
            </Link>
          </Button>
        ) : null}
      </AccountPersonCard>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        {/* Sales works on no projects or plans */}
        {can("projects.read") ? (
          <div className="min-w-0 space-y-6">
            <AccountWork />
          </div>
        ) : null}
        <SignInCard emailHelp="Your access belongs to this email. Only an admin can change it." />
      </div>
    </PageLayout>
  );
}

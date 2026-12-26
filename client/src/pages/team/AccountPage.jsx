import { UserRound } from "lucide-react";
import { Link } from "react-router";

import { AccountPersonCard } from "@/components/account/AccountPersonCard";
import { AccountWork } from "@/components/account/AccountWork";
import { SignInCard } from "@/components/account/SignInCard";
import { SignOutButton } from "@/components/account/SignOutButton";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { buildTeamMemberDetailPath } from "@/constants/routes/teamMembersRoutes";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { describeRole } from "@/utils/roles/rolePermissions";

const NO_ROLE_HELP = "An admin still has to give you a role. Until then you see only your account, notifications and to-dos.";

// The account of a team member: who they are, what they work on now and how they sign in
export function AccountPage() {
  const { access, teamMemberId } = useAuth();
  const { can } = usePermission();

  return (
    <PageLayout
      heading="Account"
      description="Your role, your work and how you sign in."
      actions={<SignOutButton />}
    >
      <AccountPersonCard about={access?.role_id ? describeRole(access) : NO_ROLE_HELP}>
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
        {/* A role may leave out projects and plans */}
        {can("projects.read") || can("productionPlans.read") ? (
          <div className="min-w-0 space-y-6">
            <AccountWork />
          </div>
        ) : null}
        <SignInCard emailHelp="Your access belongs to this email. Only an admin can change it." />
      </div>
    </PageLayout>
  );
}

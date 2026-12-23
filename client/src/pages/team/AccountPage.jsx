import { AccountCredentialsList } from "@/components/account/AccountCredentialsList";
import { TeamAccountDetailsCard } from "@/components/account/TeamAccountDetailsCard";
import { teamAccount } from "@/constants/account/teamAccount";
import { useAuth } from "@/hooks/auth/useAuth";
import { AccountHeader } from "@/components/account/AccountHeader";
import { AccountPasswordCard } from "@/components/account/AccountPasswordCard";
import { AccountStatsGrid } from "@/components/account/AccountStatsGrid";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { BRAND } from "@/constants/shared/brand";

// The account of a team member: profile, details and password
export function AccountPage() {
  const { user, teamRole } = useAuth();

  return (
    <PageContent>
      <PageHeader
        heading="Account"
        description={`Your ${BRAND.name} team account, sign-in details, and agency performance snapshot.`}
      />

      <AccountHeader
        user={user}
        roleLabel={teamAccount.department}
        bio={teamAccount.bio}
        teamRole={teamRole}
      />

      <AccountStatsGrid stats={teamAccount.stats} />

      <div className="grid gap-6 lg:grid-cols-2">
        <TeamAccountDetailsCard
          user={user}
          teamAccount={teamAccount}
          teamRole={teamRole}
        />
        <AccountCredentialsList
          credentials={teamAccount.credentials}
          specializations={teamAccount.specializations}
        />
        <AccountPasswordCard user={user} />
      </div>
    </PageContent>
  );
}

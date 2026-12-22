import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { Pencil } from "lucide-react";

import { PageContent } from "@/components/layout/PageContent";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { TeamMemberFormDialog } from "@/components/team/TeamMemberFormDialog";
import { TeamMemberProfileCard } from "@/components/team/TeamMemberProfileCard";
import { TeamMemberWork } from "@/components/team/TeamMemberWork";
import { Button } from "@/components/ui/button";
import { TEAM_MANAGEMENT_PATH } from "@/constants/routes/teamMembersRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchTeamMemberById } from "@/services/team/teamMembersService";
import { fetchTeamMemberWork } from "@/services/team/teamMemberWorkService";

const backButton = <BackLinkButton to={TEAM_MANAGEMENT_PATH} label="Back to team" />;

// One team member: profile, and the projects and plans they work on
export function TeamMemberDetailPage() {
  const { memberId } = useParams();
  const { can } = usePermissions();
  const canManage = can("team.update");
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Fetch the team member, and their projects and production plans
  const memberQuery = useQuery({
    queryKey: QUERY_KEYS.TEAM_MEMBER(memberId),
    queryFn: () => fetchTeamMemberById(memberId),
  });
  const workQuery = useQuery({
    queryKey: QUERY_KEYS.TEAM_MEMBER_WORK(memberId),
    queryFn: () => fetchTeamMemberWork(memberId),
  });
  const member = memberQuery.data;
  const error = memberQuery.error ?? workQuery.error;

  const reload = () => {
    void memberQuery.refetch();
    void workQuery.refetch();
  };

  if (memberQuery.isPending || workQuery.isPending) return <DetailPageLoading backButton={backButton} />;

  if (!member || workQuery.isLoadingError) {
    return (
      <section className="space-y-4">
        <PageHeader backButton={backButton} />
        <ErrorBanner message={error?.message ?? "Not found."} onRetry={reload} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        actions={
          <div className="flex w-full items-center justify-between gap-4">
            {backButton}
            {canManage ? (
              <Button onClick={() => setIsFormOpen(true)}>
                <Pencil className="mr-2 size-4" />
                Edit Profile
              </Button>
            ) : null}
          </div>
        }
      />

      {error ? <ErrorBanner message={error.message} onRetry={reload} /> : null}

      <TeamMemberProfileCard member={member} />
      <TeamMemberWork memberId={member.id} work={workQuery.data} canManage={canManage} />

      {canManage ? <TeamMemberFormDialog member={member} open={isFormOpen} onOpenChange={setIsFormOpen} /> : null}
    </PageContent>
  );
}

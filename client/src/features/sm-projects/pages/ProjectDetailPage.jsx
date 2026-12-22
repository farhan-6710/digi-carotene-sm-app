import { useLocation, useNavigate, useParams } from "react-router";

import { ProjectChatSection } from "@/features/chat/components/ProjectChatSection";
import { PostDialog } from "@/features/posts-management/components/PostDialog";
import { buildAddPostsPath, buildPostDetailPath } from "@/features/posts-management/constants/routes";
import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { ProjectDetailActions } from "@/features/sm-projects/components/ProjectDetailActions";
import { ProjectDetailHeaderActions } from "@/features/sm-projects/components/ProjectDetailHeaderActions";
import { ProjectDialog } from "@/features/sm-projects/components/ProjectDialog";
import { ProjectPostsTable } from "@/features/sm-projects/components/ProjectPostsTable";
import { ProjectProfileCard } from "@/features/sm-projects/components/ProjectProfileCard";
import { PROJECTS_MANAGEMENT_PATH } from "@/features/sm-projects/constants/routes";
import { useProjectDetailPage } from "@/features/sm-projects/hooks/useProjectDetailPage";
import { getProjectDisplayLabel } from "@/features/sm-projects/utils/projectFormUtils";
import { ProjectTasksSection } from "@/features/tasks-management/components/ProjectTasksSection";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { navigateBackOrFallback } from "@/shared/utils/navigateBackOrFallback";

export function ProjectDetailPage() {
  const { projectId = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const page = useProjectDetailPage(projectId);
  const { project, projectDialog } = page;
  const { openEditDialogFromPost, dialog: postDialog } = page.postDialog;

  if (page.isLoading) {
    return (
      <DetailPageLoading
        backButton={<BackLinkButton to={PROJECTS_MANAGEMENT_PATH} label="Back to SM projects" />}
      />
    );
  }

  if (!project || !page.canViewProject) {
    return (
      <section className="space-y-4">
        <ProjectDetailHeaderActions dateFilterProps={page.dateFilterProps} />
        <ErrorBanner message={page.error ?? "Project not found."} />
      </section>
    );
  }

  return (
    <PageContent>
      <ProjectDetailHeaderActions dateFilterProps={page.dateFilterProps} />

      {page.error ? <ErrorBanner message={page.error} /> : null}
      {page.dialogError ? <ErrorBanner message={page.dialogError} /> : null}

      <ProjectProfileCard
        project={project}
        postStats={page.postStats}
        teamMembers={page.teamMembers}
        actions={
          <ProjectDetailActions
            projectId={project.id}
            canEditProject={page.showProjectEdit}
            editProjectLabel={page.socialsOnlyEdit ? "Edit social links" : "Edit project"}
            canShare={page.canShare}
            contentPerformanceHref={page.contentPerformanceHref}
            campaignAnalyticsHref={page.campaignAnalyticsHref}
            onEditProject={() => projectDialog.openEditDialog(project, { socialsOnly: page.socialsOnlyEdit })}
          />
        }
      />

      {page.canReadPosts ? (
        <ProjectPostsTable
          posts={page.dateFilteredPosts}
          isLoading={page.isLoading}
          canDelete={page.canDeletePosts}
          addPostHref={
            page.canCreatePosts
              ? buildAddPostsPath({
                  date: new Date(),
                  projectId: project.id,
                  projectName: getProjectDisplayLabel(project),
                  returnToProject: true,
                })
              : undefined
          }
          reload={page.reload}
          onOpenPost={(post) => navigate(buildPostDetailPath(post.id))}
          onEditPost={page.canUpdatePosts ? openEditDialogFromPost : undefined}
        />
      ) : null}

      {page.canReadTasks ? <ProjectTasksSection projectId={project.id} projectKind="sm" /> : null}

      <ProjectChatSection project={project} teamMembers={page.teamMembers} />

      {page.canUpdatePosts || page.canCreatePosts ? <PostDialog {...postDialog} /> : null}
      {page.showProjectEdit ? (
        <ProjectDialog
          {...projectDialog.dialog}
          onDelete={
            projectDialog.dialog.onDelete
              ? async () => {
                  await projectDialog.dialog.onDelete?.();
                  navigateBackOrFallback(navigate, location, PROJECTS_MANAGEMENT_PATH);
                }
              : undefined
          }
        />
      ) : null}
    </PageContent>
  );
}

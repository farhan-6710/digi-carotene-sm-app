import { useLocation, useNavigate, useParams } from "react-router";

import { ProjectChatSection } from "@/components/chat/ProjectChatSection";
import { PostDialog } from "@/components/posts/PostDialog";
import { buildAddPostsPath, buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { ProjectDetailActions } from "@/components/projects/ProjectDetailActions";
import { ProjectDetailHeaderActions } from "@/components/projects/ProjectDetailHeaderActions";
import { ProjectDialog } from "@/components/projects/ProjectDialog";
import { ProjectPostsTable } from "@/components/projects/ProjectPostsTable";
import { ProjectProfileCard } from "@/components/projects/ProjectProfileCard";
import { PROJECTS_MANAGEMENT_PATH } from "@/constants/routes/projectsRoutes";
import { useProjectDetailPage } from "@/hooks/projects/useProjectDetailPage";
import { getProjectDisplayLabel } from "@/utils/projects/projectFormUtils";
import { ProjectTasksSection } from "@/components/tasks/ProjectTasksSection";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { navigateBackOrFallback } from "@/utils/shared/navigateBackOrFallback";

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

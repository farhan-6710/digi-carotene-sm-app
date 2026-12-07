import { Pencil } from "lucide-react";

import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { ProjectGrowthNavButtons } from "@/features/sm-projects/components/ProjectGrowthNavButtons";
import { PROJECTS_MANAGEMENT_PATH } from "@/features/sm-projects/constants/routes";
import type { ProjectDetailHeaderActionsProps } from "@/features/sm-projects/types/projectDetail";
import { ShareLinkButton } from "@/features/share/components/ShareLinkButton";
import { copyProjectShareLink } from "@/services/share/shareLinkService";
import { DateFiltersTwo } from "@/shared/components/DateFiltersTwo";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { Button } from "@/shared/ui/button";

export function ProjectDetailHeaderActions({
  projectId,
  canEditProject,
  editProjectLabel = "Edit Project",
  canShare,
  contentPerformanceHref,
  campaignAnalyticsHref,
  dateFilterProps,
  onEditProject,
}: ProjectDetailHeaderActionsProps) {
  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <BackLinkButton to={PROJECTS_MANAGEMENT_PATH} label="Back to SM projects" />
        {canEditProject && onEditProject ? (
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={onEditProject}
          >
            <Pencil className="mr-2 size-4" />
            {editProjectLabel}
          </Button>
        ) : null}
        {projectId ? (
          <ShareLinkButton
            canShare={canShare}
            onCopy={() => copyProjectShareLink(projectId)}
          />
        ) : null}
        <ProjectGrowthNavButtons
          contentPerformanceHref={contentPerformanceHref}
          campaignAnalyticsHref={campaignAnalyticsHref}
        />
      </div>
      <ListingFiltersChrome
        title="Date filters"
        activeCount={1}
        className="w-full sm:w-auto"
      >
        <DateFiltersTwo {...dateFilterProps} />
      </ListingFiltersChrome>
    </div>
  );
}

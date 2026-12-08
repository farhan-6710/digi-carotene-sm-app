import { PROJECTS_MANAGEMENT_PATH } from "@/features/sm-projects/constants/routes";
import type { ProjectDetailHeaderActionsProps } from "@/features/sm-projects/types/projectDetail";
import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { DateFiltersTwo } from "@/shared/components/DateFiltersTwo";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";

/** Detail page top row: back link on the left, the period filter for stats and posts on the right. */
export function ProjectDetailHeaderActions({ dateFilterProps }: ProjectDetailHeaderActionsProps) {
  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <BackLinkButton to={PROJECTS_MANAGEMENT_PATH} label="Back to SM projects" />
      <ListingFiltersChrome title="Date filters" activeCount={1} className="w-full sm:w-auto">
        <DateFiltersTwo {...dateFilterProps} />
      </ListingFiltersChrome>
    </div>
  );
}

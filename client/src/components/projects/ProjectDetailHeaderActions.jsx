import { PROJECTS_MANAGEMENT_PATH } from "@/constants/routes/projectsRoutes";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { DateFilters } from "@/components/shared/DateFilters";
import { TableFilters } from "@/components/shared/TableFilters";

/** Detail page top row: back link on the left, the period filter for stats and posts on the right. */
export function ProjectDetailHeaderActions({ dateFilterProps }) {
  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <BackLinkButton to={PROJECTS_MANAGEMENT_PATH} label="Back to SM projects" />
      <TableFilters title="Date filters" activeCount={1} className="w-full sm:w-auto">
        <DateFilters {...dateFilterProps} />
      </TableFilters>
    </div>
  );
}

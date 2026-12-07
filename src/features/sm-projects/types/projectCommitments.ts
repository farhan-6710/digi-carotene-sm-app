import type { ReactNode } from "react";
import type { ProjectCommitmentRow } from "@/features/sm-projects/utils/projectCommitmentsUtils";
import type { DateFiltersTwoProps } from "@/shared/types/formControls";

export type ProjectCommitmentsTableProps = {
  rows: ProjectCommitmentRow[];
  isLoading?: boolean;
  dateFilterProps?: DateFiltersTwoProps;
  viewAllPath?: string;
  title?: string;
  description?: string;
  paginated?: boolean;
  showRank?: boolean;
  headerAsideExtra?: ReactNode;
  filters?: ReactNode;
  emptyMessage?: string;
};

export type ProjectCommitmentCellsProps = {
  row: ProjectCommitmentRow;
  emphasize?: boolean;
};

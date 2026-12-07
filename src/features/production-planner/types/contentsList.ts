import type { ProductionPlanContentsListProps } from "@/features/production-planner/types/contentActions";

export type ProductionPlanContentCardsProps = {
  list: ProductionPlanContentsListProps;
  filteredContents: ProductionPlanContentsListProps["contents"];
};

export type ContentsMoveToolbarProps = {
  eligibleCount: number;
  allSelected: boolean;
  selectedCount: number;
  onToggleAll?: () => void;
  onMove?: () => void;
};

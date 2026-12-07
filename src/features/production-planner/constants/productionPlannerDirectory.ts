import type { DirectoryTableColumn } from "@/shared/types/directory";

export const PRODUCTION_PLANNER_GRID_CLASS = "grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.2fr)_5rem]";
export const PRODUCTION_PLANNER_ROW_GRID_CLASS = "grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.2fr)_5rem]";

export const PRODUCTION_PLANNER_BULK_GRID_CLASS = "grid-cols-[minmax(2.5rem,2.5rem)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.2fr)_5rem]";
export const PRODUCTION_PLANNER_BULK_ROW_GRID_CLASS = "grid-cols-[minmax(2.5rem,2.5rem)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.2fr)_5rem]";

export const productionPlannerColumns: DirectoryTableColumn[] = [
  { label: "PLAN" },
  { label: "CLIENT" },
  { label: "SHOOT DATE" },
  { label: "DELIVERABLES" },
  { label: "ACTIONS", align: "right" },
];

export const productionPlannerDirectoryConfig = {
  title: "Production Plans",
  description: "Client production schedules and deliverable targets.",
  gridClass: PRODUCTION_PLANNER_GRID_CLASS,
  columns: productionPlannerColumns,
  emptyMessage: "No production plans yet.",
} as const;

export const productionPlanContentsListConfig = {
  title: "Plan Content",
  description:
    "Each piece of content is its own card. Scan titles and notes together, then edit when needed.",
  emptyMessage: "No content in this plan yet. Add the first content to get started.",
} as const;

/** Preview lines shown on content cards before truncating. */
export const CONTENT_SCRIPT_PREVIEW_LINES = 8;
export const CONTENT_CONTEXT_PREVIEW_LINES = 4;
/** Short label — roughly 2–4 words. */
export const CONTENT_PILLAR_MAX_LENGTH = 40;

/** Clicking one of these inside a content card does not open the lightbox. */
export const CONTENT_CARD_INTERACTIVE_SELECTOR =
  "button, a, input, textarea, label, [role='checkbox'], [data-slot='checkbox'], [data-slot='switch']";

/** Number inputs in the plan dialog. */
export const PLAN_DELIVERABLE_FIELDS = [
  { field: "reelsCount", label: "Reels" },
  { field: "imagesCount", label: "Images" },
  { field: "carouselsCount", label: "Carousels" },
] as const;

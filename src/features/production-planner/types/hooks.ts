import type { ProductionPlanContent } from "@/features/production-planner/types/types";

export type UseMoveContentsToPostsOptions = {
  clientId: string;
  planShootDate: string;
  contents: ProductionPlanContent[];
  enabled: boolean;
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
};

export type UseProductionPlanDialogOptions = {
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
};

export type UsePlanContentActionsOptions = {
  planId: string;
  isDraftId: (id: string) => boolean;
  discardDraft: () => void;
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
};

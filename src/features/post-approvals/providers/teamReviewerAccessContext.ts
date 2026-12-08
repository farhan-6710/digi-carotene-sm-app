import { createContext } from "react";

type TeamReviewerAccessContextValue = {
  managesProject: boolean;
  canReview: boolean;
  pendingCount: number;
  reload: () => Promise<void>;
};

export const TeamReviewerAccessContext =
  createContext<TeamReviewerAccessContextValue | null>(null);

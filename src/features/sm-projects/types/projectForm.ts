/** SM project dialog form state (strings while editing). */
export type ProjectFormValues = {
  projectName: string;
  clientId: string;
  managerId: string;
  teamMemberIds: string[];
  facebook: string;
  instagram: string;
  linkedin: string;
  youtube: string;
  google: string;
  startDate: string;
  etaDate: string;
  committedSinglePosts: string;
  committedCarousels: string;
  committedReels: string;
  committedStories: string;
  committedVideos: string;
  isActive: boolean;
};

export type ProjectFormField = keyof Pick<
  ProjectFormValues,
  | "projectName"
  | "facebook"
  | "instagram"
  | "linkedin"
  | "youtube"
  | "google"
  | "startDate"
  | "etaDate"
  | "committedSinglePosts"
  | "committedCarousels"
  | "committedReels"
  | "committedStories"
  | "committedVideos"
>;

export type ProjectCommittedCounts = {
  committedSinglePosts: number;
  committedCarousels: number;
  committedReels: number;
  committedStories: number;
  committedVideos: number;
};

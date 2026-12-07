import type { PostApprovalPayload } from "@/features/post-approvals/types/types";
import type { PostDateTimeValue, PostType, StatusKey } from "@/features/posts-management/types/types";
import type { Slot } from "@/features/posts-management/types/postCalendarSlots";

export type PostFormValues = {
  projectId: string;
  projectName: string;
  postTitle: string;
  postType: PostType;
  socials: string[];
  postLinks: Record<string, string>;
  toBePostedOn: PostDateTimeValue | null;
  postedOn: PostDateTimeValue | null;
  clientStatus: StatusKey;
};

/** One draft day on the Add Post page (full form values per day). */
export type PostDraftDay = {
  id: string;
  values: PostFormValues;
};

/** One post to save: created directly, or sent for approval (backdated by an executive). */
export type PostSaveStep = {
  payload: PostApprovalPayload;
  needsApproval: boolean;
};

export type UsePostDialogOptions = {
  slots: Slot[];
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
};

import type { SocialPlatform } from "@/features/posts-management/constants/postsManagement";
import type { PostType, StatusKey } from "@/features/posts-management/types/types";
import type { PostDraftDay, PostFormValues } from "@/features/posts-management/types/postForm";

export type ProjectSelectProps = {
  id?: string;
  value: string;
  onChange: (projectId: string, projectLabel: string) => void;
  disabled?: boolean;
  preload?: boolean;
  selectedLabel?: string;
};

export type PostTypeSelectProps = {
  id?: string;
  value: PostType;
  onChange: (value: PostType) => void;
  disabled?: boolean;
};

export type PostDateTimePickerProps = {
  label: string;
  value: PostFormValues["toBePostedOn"];
  onChange: (value: PostFormValues["toBePostedOn"]) => void;
  required?: boolean;
  disabled?: boolean;
  /** Inline remove — renders an X in the date/time row. */
  onRemove?: () => void;
};

export type PostDialogFormFieldsProps = {
  values: PostFormValues;
  statusOptions: StatusKey[];
  disabled?: boolean;
  preloadOptions?: boolean;
  lockProject?: boolean;
  patchValues: (patch: Partial<PostFormValues>) => void;
};

export type AddPostsDayListProps = {
  drafts: PostDraftDay[];
  activeDayId: string;
  disabled?: boolean;
  onSelectDay: (dayId: string) => void;
  onAddDay: () => void;
  onRequestRemoveDay: (dayId: string) => void;
};

export type PostDialogLinkFieldsProps = {
  socials: string[];
  postLinks: Record<string, string>;
  onPostLinksChange: (links: Record<string, string>) => void;
  disabled?: boolean;
};

export type PostDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  statusOptions: StatusKey[];
  values: PostFormValues;
  patchValues: (patch: Partial<PostFormValues>) => void;
  onSave: () => void;
  onDelete?: () => void;
};

export type PostTimeSelectProps = {
  selectedTime: string;
  summaryLabel: string;
  listLabel?: string;
  onTimeChange: (time: string) => void;
  disabled?: boolean;
  side?: "top" | "bottom";
  triggerPlaceholder?: string;
};

export type SocialsSelectProps = {
  value: SocialPlatform[];
  onChange: (value: SocialPlatform[]) => void;
  disabled?: boolean;
};

export type StatusSelectProps = {
  value: StatusKey;
  onChange: (value: StatusKey) => void;
  options: StatusKey[];
  disabled?: boolean;
};

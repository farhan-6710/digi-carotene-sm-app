import type { TeamMemberFormField, TeamMemberFormValues } from "@/features/team-management/types/teamMemberForm";
import type { TeamMember } from "@/features/team-management/types/types";
import type { DirectoryEmptyAction } from "@/shared/types/directoryEmpty";
import type { ReactNode } from "react";

export type TeamMemberDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  values: TeamMemberFormValues;
  onFieldChange: (field: TeamMemberFormField, value: string) => void;
  onOnLeaveChange: (onLeave: boolean) => void;
  onSave: () => void;
  /** Soft delete first; pass `{ force: true }` after the linked-work confirm. */
  onDelete?: (options?: { force?: boolean }) => void | Promise<void>;
};

export type TeamMembersTableProps = {
  /** Shown under the empty message when nothing is filtered. */
  emptyAction?: DirectoryEmptyAction;
  members: TeamMember[];
  isLoading: boolean;
  canEdit: boolean;
  canDelete?: boolean;
  selectedIds?: string[];
  allVisibleSelected?: boolean;
  isDeleting?: boolean;
  onToggleSelect?: (memberId: string) => void;
  onToggleAllVisible?: () => void;
  onClearSelection?: () => void;
  onBulkDelete?: () => void | Promise<void>;
  onEditMember: (member: TeamMember) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
};

export type TeamMemberDialogFormFieldsProps = {
  values: TeamMemberFormValues;
  onFieldChange: (field: TeamMemberFormField, value: string) => void;
  disabled?: boolean;
};

export type TeamMemberRoleSelectProps = {
  value: TeamMemberFormValues["teamRole"];
  onChange: (teamRole: TeamMemberFormValues["teamRole"]) => void;
  disabled?: boolean;
};

export type TeamMembersTableRowProps = {
  member: TeamMember;
  canEdit: boolean;
  canDelete?: boolean;
  selected?: boolean;
  onToggleSelect?: (memberId: string) => void;
  onEditMember: (member: TeamMember) => void;
};

export type AdminSecurityNoticeProps = {
  members: TeamMember[];
};

export type TeamMemberRemoveConfirmsProps = {
  /** Parent dialog open state; both confirms reset when it closes. */
  dialogOpen: boolean;
  memberName: string;
  isSaving: boolean;
  confirmOpen: boolean;
  onConfirmOpenChange: (open: boolean) => void;
  onDelete?: (options?: { force?: boolean }) => void | Promise<void>;
};

export type ActiveAssignmentTagProps = {
  label: string;
  meta?: string;
  badge?: ReactNode;
  disabled?: boolean;
  onSelect: () => void;
};

export type ActiveAssignmentTagsProps = {
  children: ReactNode;
  emptyMessage: string;
  isLoading: boolean;
};

import type {
  TeamMemberFormField,
  TeamMemberFormValues,
} from "@/features/team-management/utils/teamMemberFormUtils";
import type {
  ManagedProjectSummary,
  MemberPlanAssignment,
  MemberPlanRoleAssignment,
  MemberProjectAssignment,
  TeamMember,
} from "@/features/team-management/types/types";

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

export type TeamMemberProfileCardProps = {
  member: TeamMember;
};

export type TeamMemberActiveProjectsSectionProps = {
  assignments: MemberProjectAssignment[];
  managedProjects: ManagedProjectSummary[];
  isLoading: boolean;
  isSaving: boolean;
  canManage: boolean;
  onAssignClick: () => void;
  onEndAssignment: (assignmentId: string) => void | Promise<void>;
};

export type TeamMemberProjectHistorySectionProps = {
  assignments: MemberProjectAssignment[];
  isLoading: boolean;
};

export type TeamMemberAssignProjectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeProjectIds: string[];
  isSaving: boolean;
  onAssign: (projectIds: string[]) => void | Promise<void>;
};

export type TeamMemberActiveProductionPlansSectionProps = {
  assignments: MemberPlanAssignment[];
  roleAssignments: MemberPlanRoleAssignment[];
  isLoading: boolean;
  isSaving: boolean;
  canManage: boolean;
  onAssignClick: () => void;
  onEndAssignment: (assignmentId: string) => void | Promise<void>;
};

export type TeamMemberAssignProductionPlanDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activePlanIds: string[];
  isSaving: boolean;
  onAssign: (planIds: string[]) => void | Promise<void>;
};

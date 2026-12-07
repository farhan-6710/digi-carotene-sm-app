import type { ManagedProjectSummary, MemberPlanAssignment, MemberPlanRoleAssignment, MemberProjectAssignment, TeamMember } from "@/features/team-management/types/types";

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

/** One tag in an assignments card. `endDescription` is set only on tags the user can end. */
export type AssignmentTagItem = {
  key: string;
  label: string;
  meta: string;
  endDescription?: string;
};

export type TeamMemberAssignmentsCardProps = {
  title: string;
  description: string;
  assignLabel: string;
  emptyMessage: string;
  endTitle: string;
  fallbackEndDescription: string;
  items: AssignmentTagItem[];
  isLoading: boolean;
  isSaving: boolean;
  canManage: boolean;
  onAssignClick: () => void;
  onEnd: (key: string) => void | Promise<void>;
};

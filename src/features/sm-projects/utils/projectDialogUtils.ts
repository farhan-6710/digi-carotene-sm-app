import type { BaseProjectFormValues } from "@/features/sm-projects/types/projectFormFields";

/** Save is enabled once name, client and manager are set. */
export function hasRequiredProjectFields(
  values: Pick<BaseProjectFormValues, "projectName" | "clientId" | "managerId">,
): boolean {
  return (
    values.projectName.trim().length > 0 &&
    values.clientId.length > 0 &&
    values.managerId.length > 0
  );
}

/** Picking a manager removes them from the team members list. */
export function withManager<T extends Pick<BaseProjectFormValues, "managerId" | "teamMemberIds">>(
  values: T,
  managerId: string,
): T {
  return {
    ...values,
    managerId,
    teamMemberIds: values.teamMemberIds.filter((id) => id !== managerId),
  };
}

/** Required-field check shared by every project kind. */
export function validateBaseProjectForm(
  values: Pick<BaseProjectFormValues, "projectName" | "clientId" | "managerId">,
): string | null {
  if (!values.projectName.trim()) return "Project name is required.";
  if (!values.clientId) return "Client is required.";
  if (!values.managerId) return "Manager is required.";
  return null;
}

export function trimOrNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

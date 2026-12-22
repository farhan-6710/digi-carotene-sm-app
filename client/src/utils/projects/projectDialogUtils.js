/** Save is enabled once name, client and manager are set. */
export function hasRequiredProjectFields(values) {
  return (
    values.projectName.trim().length > 0 &&
    values.clientId.length > 0 &&
    values.managerId.length > 0
  );
}

/** Picking a manager removes them from the team members list. */
export function withManager(values, managerId) {
  return {
    ...values,
    managerId,
    teamMemberIds: values.teamMemberIds.filter((id) => id !== managerId),
  };
}

/** Required-field check shared by every project kind. */
export function validateBaseProjectForm(values) {
  if (!values.projectName.trim()) return "Project name is required.";
  if (!values.clientId) return "Client is required.";
  if (!values.managerId) return "Manager is required.";
  return null;
}

export function trimOrNull(value) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

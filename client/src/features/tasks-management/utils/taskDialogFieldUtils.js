/** Apply one field change; clears assignees/deps when the project changes. */
export function applyTaskFormFieldChange(current, field, value) {
  const next = { ...current, [field]: value };
  if (field === "projectKey" && value !== current.projectKey) {
    next.assigneeKeys = [];
    next.followerKeys = [];
  }
  if (field === "assigneeKeys") {
    const keys = value;
    next.followerKeys = current.followerKeys.filter(
      (followerKey) => !keys.includes(followerKey),
    );
  }
  return next;
}

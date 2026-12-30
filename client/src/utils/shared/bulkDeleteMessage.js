// The question before deleting the ticked rows
export function formatBulkDeleteMessage(count, singular, plural) {
  if (count === 1) {
    return `This ${singular} will be deleted.`;
  }
  return `${count} ${plural} will be deleted.`;
}

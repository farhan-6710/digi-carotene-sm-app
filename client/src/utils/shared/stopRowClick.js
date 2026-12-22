/** Stop row navigation for edit buttons and nested links. */
export function stopRowClick(event) {
  event.stopPropagation();
}

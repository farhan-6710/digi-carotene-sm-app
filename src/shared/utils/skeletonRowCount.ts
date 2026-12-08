/** Shortest list row a loading table draws (px); smaller than real rows so placeholders always reach the bottom. */
const SKELETON_ROW_PX = 48;
const MIN_SKELETON_ROWS = 6;

/** How many placeholder rows fill the current viewport height. */
export function skeletonRowCount(viewportHeight: number = window.innerHeight): number {
  return Math.max(MIN_SKELETON_ROWS, Math.ceil(viewportHeight / SKELETON_ROW_PX));
}

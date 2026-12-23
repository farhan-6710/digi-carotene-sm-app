// The row fades at the side where more follows, so the chosen item stands clear of that
const FADE_WIDTH = 28;

// Scrolls a row sideways until the chosen item in it is fully visible. An item that is visible already does not move
export function scrollToChosen(row, item) {
  if (!row || !item) return;
  const rowBox = row.getBoundingClientRect();
  const itemBox = item.getBoundingClientRect();

  if (itemBox.left < rowBox.left) row.scrollLeft -= rowBox.left - itemBox.left + FADE_WIDTH;
  else if (itemBox.right > rowBox.right) row.scrollLeft += itemBox.right - rowBox.right + FADE_WIDTH;
}

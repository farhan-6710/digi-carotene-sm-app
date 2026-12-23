// Scrolls the page or the sheet around an element, so that the element stands again at the height it had before.
// oldTop: its distance from the top of the screen before the change
export function keepInPlace(element, oldTop) {
  const moved = element.getBoundingClientRect().top - oldTop;
  if (moved === 0) return;

  let area = element.parentElement;
  while (area && !(area.scrollHeight > area.clientHeight && /auto|scroll/.test(getComputedStyle(area).overflowY))) {
    area = area.parentElement;
  }
  (area ?? document.scrollingElement).scrollTop += moved;
}

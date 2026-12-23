// The ?. is for the tests, which run without a browser
let wasLastInputClick = false;
globalThis.addEventListener?.("pointerdown", () => (wasLastInputClick = true), true);
globalThis.addEventListener?.("keydown", () => (wasLastInputClick = false), true);

// For onCloseAutoFocus of a menu, picker or dialog: closed with a click, its button does not get the focus back, so no
// focus ring shows. Closed with the keyboard it does, so the next Tab goes on from there
export function skipFocusAfterClick(event) {
  if (wasLastInputClick) event.preventDefault();
}

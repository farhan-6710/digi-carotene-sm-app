import { useRef } from "react";

import { skipFocusAfterClick } from "@/utils/shared/skipFocusAfterClick";

// The button that was used to open a popup or sheet. An item of a menu is gone by the time it closes, so then the
// button of that menu
function findOpener() {
  const menu = document.activeElement?.closest("[role=menu]");
  return menu ? document.getElementById(menu.getAttribute("aria-labelledby")) : document.activeElement;
}

// Puts the keyboard focus back on the button that opened a popup or sheet, when it is closed with the keyboard. Give the result to its content
export function useReturnFocus() {
  const opener = useRef(null);

  return {
    onOpenAutoFocus: () => {
      opener.current = findOpener();
    },
    onCloseAutoFocus: (event) => {
      skipFocusAfterClick(event);
      if (event.defaultPrevented) return;
      event.preventDefault();
      opener.current?.focus();
    },
  };
}

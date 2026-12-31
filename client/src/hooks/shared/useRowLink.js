import { useNavigate } from "react-router";

const openInNewTab = (to) => window.open(to, "_blank", "noopener");

// The props of a table row or card that opens `to`, like a link: with a click or Enter, and in a new tab with
// Cmd, Ctrl or the middle button. Buttons and links inside it use `stopRowClick`
export function useRowLink(to) {
  const navigate = useNavigate();

  return {
    role: "link",
    tabIndex: 0,
    onClick: (event) => (event.metaKey || event.ctrlKey ? openInNewTab(to) : navigate(to)),
    // On Windows the middle button would start to scroll
    onMouseDown: (event) => event.button === 1 && event.preventDefault(),
    onAuxClick: (event) => {
      if (event.button === 1 && !event.target.closest("a, button")) openInNewTab(to);
    },
    onKeyDown: (event) => {
      // Enter on a button or link inside the row belongs to that button
      if (event.target !== event.currentTarget) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        navigate(to);
      }
    },
  };
}

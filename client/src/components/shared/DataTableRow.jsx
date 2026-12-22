import { useNavigate } from "react-router";

import { cn } from "@/lib/utils";

/**
 * Clickable table row — whole row opens `to`, with hover + pointer.
 * Use `stopRowClick` on action buttons and nested interactive links.
 */
export function DataTableRow({
  to,
  className,
  children,
}) {
  const navigate = useNavigate();

  const go = () => navigate(to);

  const onKeyDown = (event) => {
    // Enter on a button or link inside the row belongs to that button
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      go();
    }
  };

  return (
    <div
      role="link"
      tabIndex={0}
      className={cn(
        "cursor-pointer transition-colors hover:bg-muted/40",
        className,
      )}
      onClick={go}
      onKeyDown={onKeyDown}
    >
      {children}
    </div>
  );
}

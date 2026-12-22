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

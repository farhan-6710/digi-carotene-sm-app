import { useNavigate } from "react-router";

import { cn } from "@/shared/lib/utils";

/**
 * Clickable directory listing row — whole row opens `to`, with hover + pointer.
 * Use `stopDirectoryRowNav` on action buttons and nested interactive links.
 */
export function DirectoryTableRow({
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

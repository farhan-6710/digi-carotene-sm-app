import { Link } from "react-router";

import { usePageTransition } from "@/providers/pageTransitionContext";
import { routePath } from "@/utils/layout/routePath";

// A link that lets the open page leave with an animation first
export function TransitionLink({
  onClick,
  className,
  to,
  children,
}) {
  const { navigateWithTransition, activePath } = usePageTransition();

  const handleClick = (event) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    navigateWithTransition(to);
  };

  const isActive = activePath === routePath(to);
  const resolvedClassName =
    typeof className === "function"
      ? className({ isActive, isPending: false, isTransitioning: false })
      : className;

  return (
    <Link to={to} onClick={handleClick} className={resolvedClassName}>
      {children}
    </Link>
  );
}

import { Link } from "react-router";

import { usePermission } from "@/hooks/shared/usePermission";
import { cn } from "@/lib/utils";

// A link to a page that not every role may open, such as permission="clients.read". For the others it is plain text.
// className: for both
export function PermissionLink({ permission, to, className, children }) {
  const { can } = usePermission();
  if (!can(permission)) return <span className={className}>{children}</span>;

  return (
    <Link to={to} className={cn(className, "text-primary hover:underline")}>
      {children}
    </Link>
  );
}

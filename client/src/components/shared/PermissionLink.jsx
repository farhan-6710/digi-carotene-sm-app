import { Link } from "react-router";

import { usePermission } from "@/hooks/shared/usePermission";
import { cn } from "@/lib/utils";

// A link to a page that not every role may open, such as permission="clients.read". For the others it is plain text.
// className: for both. linkClassName: only for the link
export function PermissionLink({ permission, to, className, linkClassName = "text-primary hover:underline", children }) {
  const { can } = usePermission();
  if (!can(permission)) return <span className={className}>{children}</span>;

  return (
    <Link to={to} className={cn(className, linkClassName)}>
      {children}
    </Link>
  );
}

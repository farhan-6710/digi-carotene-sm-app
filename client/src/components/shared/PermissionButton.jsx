import { Button } from "@/components/ui/button";
import { usePermission } from "@/hooks/shared/usePermission";

// A button that is only there when the signed-in person may do this, such as Add, Edit and Delete.
// permission: "projects.update". record: the row it changes, for a role that may only change its own. The rest goes to Button
export function PermissionButton({ permission, record, ...props }) {
  const { can } = usePermission();
  if (!can(permission, record)) return null;

  return <Button {...props} />;
}

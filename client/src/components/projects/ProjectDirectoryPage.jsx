import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { Button } from "@/components/ui/button";

/** Page frame of the SM, dev and other project lists: heading, Add button and dialog by role. */
export function ProjectDirectoryPage({
  heading,
  description,
  error,
  onAdd,
  dialog,
  children,
}) {
  const { can } = usePermissions();

  return (
    <PageLayout
      heading={heading}
      description={description}
      error={error}
      actions={
        can("projects.create") ? (
          <Button onClick={onAdd}>
            <Plus className="mr-2 size-4" />
            Add Project
          </Button>
        ) : null
      }
      dialog={can("projects.create") || can("projects.update") ? dialog : null}
    >
      {children}
    </PageLayout>
  );
}

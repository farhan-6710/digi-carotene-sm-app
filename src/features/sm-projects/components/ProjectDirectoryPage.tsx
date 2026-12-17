import { Plus } from "lucide-react";

import type { ProjectDirectoryPageProps } from "@/features/sm-projects/types/projectDirectory";
import { PageShell } from "@/shared/components/PageShell";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { Button } from "@/shared/ui/button";

/** Page frame of the SM, dev and other project lists: heading, Add button and dialog by role. */
export function ProjectDirectoryPage({
  heading,
  description,
  error,
  onAdd,
  dialog,
  children,
}: ProjectDirectoryPageProps) {
  const { can } = usePermissions();

  return (
    <PageShell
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
    </PageShell>
  );
}

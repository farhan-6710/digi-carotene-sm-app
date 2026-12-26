import { Plus } from "lucide-react";

import { PostFormFields } from "@/components/posts/PostFormFields";
import { FadeIn } from "@/components/shared/FadeIn";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { isPlannedInPast } from "@/utils/posts/postFormUtils";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

// The open post of the Add posts page, with the buttons to add another one and to save all of them. count: how many
export function AddPostsForm({ form, setForm, isProjectLocked, count, canSave, isSaving, onAdd, onSave }) {
  const { role } = usePermissions();

  // The server decides it, this only tells it before saving
  const needsApproval = !isAdminOrManagerRole(role) && isPlannedInPast(form);

  return (
    <FadeIn as="section" className="raised-card">
      <div className="space-y-5 p-4 sm:p-5">
        <PostFormFields form={form} setForm={setForm} disabled={isSaving} lockProject={isProjectLocked} />
        {needsApproval ? (
          <p className="rounded-md border bg-background px-3 py-2 text-muted-foreground">
            This time is over. The project manager or an admin has to approve the post first.
          </p>
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-2 border-t p-4 sm:flex sm:justify-end sm:px-5">
        <Button type="button" variant="outline" onClick={onAdd} disabled={isSaving}>
          <Plus aria-hidden="true" />
          Add another
        </Button>
        <Button type="button" onClick={onSave} disabled={!canSave || isSaving}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {count > 1 ? `Save ${count} posts` : "Save post"}
        </Button>
      </div>
    </FadeIn>
  );
}

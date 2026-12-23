import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Navigate, useNavigate, useSearchParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { AddPostsForm } from "@/components/posts/AddPostsForm";
import { PostDraftsList } from "@/components/posts/PostDraftsList";
import { RemoveDraftDialog } from "@/components/posts/RemoveDraftDialog";
import { AskBeforeLeaving } from "@/components/shared/AskBeforeLeaving";
import { PageHeader } from "@/components/shared/PageHeader";
import { readAddPostsAddress } from "@/constants/routes/postsRoutes";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { cn } from "@/lib/utils";
import { createPost } from "@/services/posts/postsService";
import { findPostDateProblem, hasRequiredPostFields, moveToNextDay, newDraft, newPostForm, toPostData } from "@/utils/posts/postFormUtils";
import { showPostsSavedToast } from "@/utils/posts/postsSavedToast";
import { refreshPosts } from "@/utils/posts/refreshPosts";
import { showToast } from "@/utils/shared/showToast";

// Adds one or several posts at once
export function AddPostsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const canCreate = usePermissions().can("posts.create");
  const { date, time, project, isProjectLocked, backPath, backLabel } = readAddPostsAddress(searchParams);

  // The posts to add, and the one that is open in the form
  const [drafts, setDrafts] = useState(() => [newDraft(newPostForm(date ?? new Date(), project, time))]);
  const [firstDrafts] = useState(drafts);
  const [activeId, setActiveId] = useState(drafts[0].id);
  const [removingDraft, setRemovingDraft] = useState(null);
  const activeDraft = drafts.find((draft) => draft.id === activeId) ?? drafts[0];
  const isSeveral = drafts.length > 1;

  // Save the posts one by one, in order. When one fails, those before it are saved, so they leave the page:
  // pressing the button again must not add them twice
  const saveMutation = useMutation({
    mutationFn: async () => {
      let created = 0;
      let requested = 0;
      try {
        for (const draft of drafts) {
          const saved = await createPost(toPostData(draft.form));
          if (saved.needs_approval) requested += 1;
          else created += 1;
        }
      } catch (error) {
        setDrafts(drafts.slice(created + requested));
        if (created + requested > 0) showPostsSavedToast(created, requested);
        throw error;
      }
      showPostsSavedToast(created, requested);
    },
    onSuccess: () => navigate(backPath),
    onError: (error) => showToast("error", error.message),
    onSettled: () => void refreshPosts(queryClient),
  });
  const isSaving = saveMutation.isPending;

  // Check every post first, so nothing is saved while one of them is not complete
  const save = () => {
    const problem = drafts.map((draft) => findPostDateProblem(draft.form)).find(Boolean);
    if (problem) return showToast("error", problem);
    saveMutation.mutate();
  };

  // Add a copy of the open post, one day later
  const addDraft = () => {
    const draft = newDraft(moveToNextDay(activeDraft.form));
    setDrafts([...drafts, draft]);
    setActiveId(draft.id);
  };

  // Change the open post. change: gets its form and returns the new one
  const setActiveForm = (change) => {
    const changeOpen = (draft) => (draft.id === activeDraft.id ? { ...draft, form: change(draft.form) } : draft);
    setDrafts((current) => current.map(changeOpen));
  };

  // Somebody who may only read posts has nothing to do here
  if (!canCreate) return <Navigate to={backPath} replace />;

  return (
    <PageContent>
      <PageHeader
        heading="Add posts"
        description="Add one post, or several at once. Each new one starts as a copy, a day later."
        back={{ to: backPath, label: backLabel }}
      />

      <div className={cn("grid gap-4", isSeveral ? "lg:grid-cols-[18rem_minmax(0,1fr)]" : "max-w-3xl")}>
        {isSeveral ? (
          <PostDraftsList drafts={drafts} activeId={activeDraft.id} disabled={isSaving} onSelect={setActiveId} onRemove={setRemovingDraft} />
        ) : null}

        <AddPostsForm
          form={activeDraft.form}
          setForm={setActiveForm}
          isProjectLocked={isProjectLocked}
          count={drafts.length}
          canSave={drafts.every((draft) => hasRequiredPostFields(draft.form))}
          isSaving={isSaving}
          onAdd={addDraft}
          onSave={save}
        />
      </div>

      <AskBeforeLeaving hasUnsavedChanges={drafts !== firstDrafts && !isSaving} />
      <RemoveDraftDialog
        draft={removingDraft}
        onClose={() => setRemovingDraft(null)}
        onRemove={() => setDrafts(drafts.filter((draft) => draft.id !== removingDraft.id))}
      />
    </PageContent>
  );
}

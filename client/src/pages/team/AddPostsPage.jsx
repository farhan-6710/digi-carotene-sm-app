import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { AddPostsList } from "@/components/posts/AddPostsList";
import { PostFormFields } from "@/components/posts/PostFormFields";
import { RemoveDraftDialog } from "@/components/posts/RemoveDraftDialog";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { readAddPostsAddress } from "@/constants/routes/postsRoutes";
import { createPost } from "@/services/posts/postsService";
import { findPostDateProblem, hasRequiredPostFields, moveToNextDay, newPostForm, toPostData } from "@/utils/posts/postFormUtils";
import { showPostsSavedToast } from "@/utils/posts/postsSavedToast";
import { refreshPosts } from "@/utils/posts/refreshPosts";
import { showToast } from "@/utils/shared/showToast";

// One post that is not saved yet. The id only tells the posts on this page apart
const newDraft = (form) => ({ id: crypto.randomUUID(), form });

// Adds one or several posts at once
export function AddPostsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const { date, project, isProjectLocked, backPath, backLabel } = readAddPostsAddress(searchParams);

  // The posts to add, and the one that is open in the form
  const [drafts, setDrafts] = useState(() => [newDraft(newPostForm(date ?? new Date(), project))]);
  const [activeId, setActiveId] = useState(drafts[0].id);
  const [removingDraft, setRemovingDraft] = useState(null);
  const activeDraft = drafts.find((draft) => draft.id === activeId) ?? drafts[0];
  const projectName = activeDraft.form.projectName.trim();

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
    if (problem) return showToast("error", `Day form: ${problem}`);
    saveMutation.mutate();
  };

  // Add a copy of the open post, one day later
  const addDraft = () => {
    const draft = newDraft(moveToNextDay(activeDraft.form));
    setDrafts([...drafts, draft]);
    setActiveId(draft.id);
  };

  // Change the open post. change: gets its form and returns the new one
  const setActiveForm = (change) =>
    setDrafts((current) =>
      current.map((draft) => (draft.id === activeDraft.id ? { ...draft, form: change(draft.form) } : draft)),
    );

  return (
    <PageContent>
      <PageHeader
        heading={projectName ? `Add Posts for ${projectName}` : "Add posts"}
        description={projectName ? `Create and schedule posts for ${projectName}.` : "Create and schedule multiple posts in one go."}
        backButton={<BackLinkButton to={backPath} label={backLabel} />}
        actions={
          <Button className="rounded-full" onClick={save} disabled={!drafts.every((draft) => hasRequiredPostFields(draft.form)) || isSaving}>
            {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
            {isSaving ? "Creating..." : drafts.length > 1 ? `Save ${drafts.length} posts` : "Save post"}
          </Button>
        }
      />

      <div className="grid min-h-[28rem] gap-6 lg:grid-cols-[minmax(14rem,18rem)_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <AddPostsList
            drafts={drafts}
            activeId={activeDraft.id}
            disabled={isSaving}
            onSelect={setActiveId}
            onAdd={addDraft}
            onRemove={setRemovingDraft}
          />
        </aside>

        <section className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-6">
          <PostFormFields form={activeDraft.form} setForm={setActiveForm} disabled={isSaving} lockProject={isProjectLocked} />
        </section>
      </div>

      <RemoveDraftDialog
        draft={removingDraft}
        onClose={() => setRemovingDraft(null)}
        onRemove={() => setDrafts(drafts.filter((draft) => draft.id !== removingDraft.id))}
      />
    </PageContent>
  );
}

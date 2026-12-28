import { PostDateTimePicker } from "@/components/posts/PostDateTimePicker";
import { PostLinkFields } from "@/components/posts/PostLinkFields";
import { PostStatusField } from "@/components/posts/PostStatusField";
import { PostTypeSelect } from "@/components/posts/PostTypeSelect";
import { ProjectSelect } from "@/components/posts/ProjectSelect";
import { SocialsSelect } from "@/components/posts/SocialsSelect";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { toStatusValues } from "@/utils/posts/postFormUtils";

const LABEL_CLASS = "block text-xs font-semibold text-muted-foreground";

// The fields of a post, for PostFormSheet and the Add posts page. lockProject: the project can't be changed
export function PostFormFields({ form, setForm, disabled = false, lockProject = false }) {
  const change = (values) => setForm((current) => ({ ...current, ...values }));

  return (
    <div className="@container space-y-5">
      <label className={LABEL_CLASS}>
        Title
        <input
          value={form.postTitle}
          onChange={(event) => change({ postTitle: event.target.value })}
          placeholder="e.g. Summer skincare routine"
          className={formFieldClassName}
          disabled={disabled}
        />
      </label>

      <div className="space-y-2">
        <label htmlFor="post-project" className={LABEL_CLASS}>
          Project *
        </label>
        <ProjectSelect
          id="post-project"
          value={form.projectId}
          onChange={(projectId, projectName) => change({ projectId, projectName })}
          disabled={disabled || lockProject}
          selectedLabel={form.projectName}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 @sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="post-type" className={LABEL_CLASS}>
            Type
          </label>
          <PostTypeSelect
            id="post-type"
            value={form.postType}
            onChange={(postType) => change({ postType })}
            disabled={disabled}
          />
        </div>
        <SocialsSelect value={form.socials} onChange={(socials) => change({ socials })} disabled={disabled} />
      </div>

      <PostDateTimePicker
        label="Planned date *"
        value={form.toBePostedOn}
        onChange={(toBePostedOn) => change({ toBePostedOn })}
        required
        disabled={disabled}
      />

      <PostStatusField
        value={form.status}
        onChange={(status) => change(toStatusValues(form, status))}
        disabled={disabled}
      />

      {form.status === "posted" ? (
        <PostDateTimePicker
          label="Posted on"
          value={form.postedOn}
          onChange={(postedOn) => change({ postedOn })}
          disabled={disabled}
        />
      ) : null}

      <PostLinkFields
        socials={form.socials}
        postLinks={form.postLinks}
        onPostLinksChange={(postLinks) => change({ postLinks })}
        disabled={disabled}
      />
    </div>
  );
}

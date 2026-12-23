import { ProjectSelect } from "@/components/posts/ProjectSelect";
import { PostTypeSelect } from "@/components/posts/PostTypeSelect";
import { PostDateTimePicker } from "@/components/posts/PostDateTimePicker";
import { PostLinkFields } from "@/components/posts/PostLinkFields";
import { SocialsSelect } from "@/components/posts/SocialsSelect";
import { PostStatusField } from "@/components/posts/PostStatusField";
import { formFieldClassName } from "@/constants/shared/formStyles";

// The fields of a post, for the edit dialog and the Add Posts page. lockProject: the project can't be changed
export function PostFormFields({ form, setForm, disabled = false, lockProject = false }) {
  const change = (values) => setForm((current) => ({ ...current, ...values }));
  const showPostedOn = form.status === "scheduled" || form.status === "posted";

  return (
    <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-muted-foreground">
          Post title
          <input
            value={form.postTitle}
            onChange={(event) => change({ postTitle: event.target.value })}
            placeholder="e.g. Summer Skincare Routine"
            className={formFieldClassName}
            disabled={disabled}
          />
        </label>
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-muted-foreground">
            Social media project
          </span>
          <ProjectSelect
            value={form.projectId}
            onChange={(projectId, projectName) =>
              change({ projectId, projectName })
            }
            disabled={disabled || lockProject}
            selectedLabel={form.projectName}
          />
        </div>
      </div>

      <div className="space-y-2">
        <span className="block text-xs font-semibold text-muted-foreground">
          Post type
        </span>
        <PostTypeSelect
          value={form.postType}
          onChange={(postType) => change({ postType })}
          disabled={disabled}
        />
      </div>

      <SocialsSelect
        value={form.socials}
        onChange={(socials) => change({ socials })}
        disabled={disabled}
      />

      <PostDateTimePicker
        label="To be posted on"
        value={form.toBePostedOn}
        onChange={(toBePostedOn) => change({ toBePostedOn })}
        required
        disabled={disabled}
      />

      <PostStatusField
        value={form.status}
        onChange={(status) => change({ status, postedOn: status === "posted" ? form.postedOn : null })}
        disabled={disabled}
      />

      {showPostedOn ? (
        <div className="animate-in duration-200 fade-in slide-in-from-top-2">
          <PostDateTimePicker
            label="Posted on"
            value={form.postedOn}
            onChange={(postedOn) => change({ postedOn })}
            disabled={disabled}
          />
        </div>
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

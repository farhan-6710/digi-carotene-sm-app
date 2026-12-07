import { PostTypeSelect } from "@/features/posts-management/components/PostTypeSelect";
import { SocialsSelect } from "@/features/posts-management/components/SocialsSelect";
import { DEFAULT_POST_TYPE, postTypeLabels } from "@/features/posts-management/constants/postsManagement";
import { ContentCardTextDetails } from "@/features/production-planner/components/ContentCardTextDetails";
import { ContentDetailField } from "@/features/production-planner/components/ContentDetailField";
import type { ContentCardDetailsProps } from "@/features/production-planner/types/contentCard";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";

/** All editable detail fields of a content card. */
export function ContentCardDetails(props: ContentCardDetailsProps) {
  const { content, values, setField, editingDetails, isSaving } = props;
  const socials = content.socials ?? [];

  return (
    <>
      <ContentCardTextDetails {...props} />

      <div className="grid gap-4 sm:grid-cols-2">
        <ContentDetailField
          label="Post type"
          editing={editingDetails}
          input={
            <PostTypeSelect value={values.postType} onChange={(type) => setField("postType", type)} disabled={isSaving} />
          }
          view={<p className="text-sm text-foreground">{postTypeLabels[content.post_type || DEFAULT_POST_TYPE]}</p>}
          emptyText=""
        />
        <div>
          {/* SocialsSelect brings its own label, so the read-only label is only shown when not editing. */}
          {editingDetails ? (
            <SocialsSelect value={values.socials} onChange={(next) => setField("socials", next)} disabled={isSaving} />
          ) : (
            <ContentDetailField
              label="Social platforms"
              editing={false}
              input={null}
              view={socials.length > 0 ? <p className="text-sm text-foreground">{socials.join(", ")}</p> : null}
              emptyText="None selected"
            />
          )}
        </div>
      </div>

      <ContentDetailField
        label="Shoot notes"
        editing={editingDetails}
        input={
          <textarea
            value={values.shootNotes}
            onChange={(event) => setField("shootNotes", event.target.value)}
            rows={3}
            className={cn(formFieldClassName, "mt-0 resize-y")}
            placeholder="Notes for this shoot (before or after)..."
            disabled={isSaving}
          />
        }
        view={
          content.shoot_notes ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">{content.shoot_notes}</p>
          ) : null
        }
        emptyText="No shoot notes yet."
      />
    </>
  );
}

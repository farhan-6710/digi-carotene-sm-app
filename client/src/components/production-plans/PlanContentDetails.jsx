import { DEFAULT_POST_TYPE, postTypeLabels } from "@/constants/posts/postsManagement";
import { formatShootDay } from "@/utils/production-plans/shootDay";
import { toExternalUrl } from "@/utils/shared/externalUrl";

// Every detail of a content as text. What is empty is left out, except the script, which is the work to do
export function PlanContentDetails({ content, plan }) {
  const shootDate = content.shoot_date ?? plan.shoot_date;
  const facts = [
    { label: "Type", value: postTypeLabels[content.post_type || DEFAULT_POST_TYPE] },
    { label: "Shoot date", value: shootDate ? formatShootDay(shootDate) : null },
    { label: "Content pillar", value: content.content_pillar },
    { label: "Platforms", value: content.socials?.join(", ") },
  ].filter(({ value }) => value);

  const texts = [
    { label: "Context", value: content.context_description },
    { label: "Script", value: content.script || <span className="text-muted-foreground">No script yet.</span> },
    { label: "Shoot notes", value: content.shoot_notes },
  ].filter(({ value }) => value);

  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
      {facts.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 wrap-anywhere">{value}</dd>
        </div>
      ))}
      {texts.map(({ label, value }) => (
        <div key={label} className="col-span-2">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="mt-1 leading-relaxed wrap-anywhere whitespace-pre-wrap">{value}</dd>
        </div>
      ))}
      {content.reference_link ? (
        <div className="col-span-2">
          <dt className="text-xs text-muted-foreground">Reference link</dt>
          <dd className="mt-0.5">
            <a
              href={toExternalUrl(content.reference_link)}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-primary hover:underline"
            >
              {content.reference_link}
            </a>
          </dd>
        </div>
      ) : null}
    </dl>
  );
}

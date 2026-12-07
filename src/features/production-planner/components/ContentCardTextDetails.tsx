import { format } from "date-fns";

import { ContentClampedText } from "@/features/production-planner/components/ContentClampedText";
import { ContentDetailField } from "@/features/production-planner/components/ContentDetailField";
import { buildContentTextInputs } from "@/features/production-planner/components/buildContentTextInputs";
import {
  CONTENT_CONTEXT_PREVIEW_LINES,
  CONTENT_SCRIPT_PREVIEW_LINES,
} from "@/features/production-planner/constants/productionPlannerDirectory";
import type { ContentCardDetailsProps } from "@/features/production-planner/types/contentCard";
import { parseUrlDateParam } from "@/shared/utils/urlDateParams";

/** Title, pillar, shoot date, context, script and reference link. */
export function ContentCardTextDetails(props: ContentCardDetailsProps) {
  const { content, editingDetails, expandDetails } = props;
  const shootDate = parseUrlDateParam(content.shoot_date);
  const inputs = buildContentTextInputs(props);

  return (
    <>
      {editingDetails ? (
        <ContentDetailField label="Title" editing input={inputs.title} view={null} emptyText="" />
      ) : null}
      <ContentDetailField
        label="Content pillar"
        editing={editingDetails}
        input={inputs.pillar}
        view={content.content_pillar ? <p className="text-sm text-foreground">{content.content_pillar}</p> : null}
        emptyText="No content pillar yet."
      />
      <ContentDetailField
        label="Shoot date"
        editing={editingDetails}
        input={inputs.shootDate}
        view={shootDate ? <p className="text-sm text-foreground">{format(shootDate, "MMMM d, yyyy")}</p> : null}
        emptyText="No shoot date yet."
      />
      <ContentDetailField
        label="Context description"
        editing={editingDetails}
        input={inputs.context}
        view={
          content.context_description ? (
            <ContentClampedText text={content.context_description} lines={CONTENT_CONTEXT_PREVIEW_LINES} expand={expandDetails} />
          ) : null
        }
        emptyText="No context yet."
      />
      <ContentDetailField
        label="Script"
        editing={editingDetails}
        input={inputs.script}
        view={
          content.script ? (
            <ContentClampedText text={content.script} lines={CONTENT_SCRIPT_PREVIEW_LINES} expand={expandDetails} />
          ) : null
        }
        emptyText="No script yet."
      />
      <ContentDetailField
        label="Reference link"
        editing={editingDetails}
        input={inputs.reference}
        view={
          content.reference_link ? (
            <a href={content.reference_link} target="_blank" rel="noopener noreferrer" className="text-sm text-primary break-all hover:underline">
              {content.reference_link}
            </a>
          ) : null
        }
        emptyText="No reference link yet."
      />
    </>
  );
}

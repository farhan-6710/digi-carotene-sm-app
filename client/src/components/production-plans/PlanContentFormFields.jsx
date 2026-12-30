import { PostTypeSelect } from "@/components/posts/PostTypeSelect";
import { SocialsSelect } from "@/components/posts/SocialsSelect";
import { DatePicker } from "@/components/shared/DatePicker";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";
import { formatShootDay } from "@/utils/production-plans/shootDay";

// The most characters of a content pillar: about 2 to 4 words
const CONTENT_PILLAR_MAX_LENGTH = 40;
const LABEL_CLASS = "block text-xs font-semibold text-muted-foreground";

// The fields of a content, in the order in which it is written
export function PlanContentFormFields({ plan, form, onFieldChange, disabled }) {
  // The parts that all text fields share
  const textProps = (field, placeholder, className) => ({
    value: form[field],
    onChange: (event) => onFieldChange(field, event.target.value),
    placeholder,
    className: cn(formFieldClassName, className),
    disabled,
  });

  return (
    <>
      <label className={LABEL_CLASS}>
        Title *
        <input {...textProps("itemName", "e.g. Three skin tips")} />
      </label>
      <label className={LABEL_CLASS}>
        Type
        <div className="mt-2">
          <PostTypeSelect
            value={form.postType}
            onChange={(type) => type && onFieldChange("postType", type)}
            disabled={disabled}
          />
        </div>
      </label>
      <SocialsSelect value={form.socials} onChange={(socials) => onFieldChange("socials", socials)} disabled={disabled} />
      <label className={LABEL_CLASS}>
        Content pillar
        <input {...textProps("contentPillar", "2 to 4 words, e.g. Education")} maxLength={CONTENT_PILLAR_MAX_LENGTH} />
      </label>
      <label className={LABEL_CLASS}>
        Context
        <textarea {...textProps("contextDescription", "What is it about, and what do we see?", "min-h-20 resize-y")} />
      </label>
      <label className={LABEL_CLASS}>
        Script
        <textarea {...textProps("script", "What is said and shown, step by step", "min-h-40 resize-y")} />
      </label>
      <label className={LABEL_CLASS}>
        Reference link
        <input {...textProps("referenceLink", "https://...")} />
      </label>
      <DatePicker
        label="Shoot date"
        value={form.shootDate}
        onChange={(day) => onFieldChange("shootDate", day)}
        placeholder={plan.shoot_date ? `Same as the plan: ${formatShootDay(plan.shoot_date)}` : "Select date"}
        clearable
        onClear={() => onFieldChange("shootDate", "")}
        disabled={disabled}
      />
      <label className={LABEL_CLASS}>
        Shoot notes
        <textarea {...textProps("shootNotes", "Before or after the shoot, e.g. people, props", "min-h-20 resize-y")} />
      </label>
    </>
  );
}

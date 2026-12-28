import { ClientSelect } from "@/components/clients/ClientSelect";
import { ProjectFormGroup } from "@/components/projects/ProjectFormGroup";
import { ProjectTeamFields } from "@/components/projects/ProjectTeamFields";
import { DatePicker } from "@/components/shared/DatePicker";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";

const LABEL_CLASS = "block text-xs font-semibold text-muted-foreground";

// The first fields of every project form, in the same order for all kinds: project, team and dates.
// project: the saved project, or null for a new one
export function ProjectMainFields({ project, form, onChange, namePlaceholder, hasDescription = false, disabled }) {
  const changeField = (field, value) => onChange({ ...form, [field]: value });

  return (
    <>
      <ProjectFormGroup title="Project">
        <label className={LABEL_CLASS}>
          Project name *
          <input
            value={form.projectName}
            onChange={(event) => changeField("projectName", event.target.value)}
            placeholder={namePlaceholder}
            className={formFieldClassName}
            disabled={disabled}
          />
        </label>
        <label className={LABEL_CLASS}>
          Client *
          <div className="mt-2">
            <ClientSelect
              value={form.clientId}
              onChange={(clientId) => changeField("clientId", clientId)}
              placeholder="Select client"
              seedClient={project?.clients}
              disabled={disabled}
            />
          </div>
        </label>
        {hasDescription ? (
          <label className={LABEL_CLASS}>
            Description
            <textarea
              value={form.description}
              onChange={(event) => changeField("description", event.target.value)}
              className={cn(formFieldClassName, "min-h-20 resize-y")}
              placeholder="What is this project about?"
              disabled={disabled}
            />
          </label>
        ) : null}
      </ProjectFormGroup>

      <ProjectFormGroup title="Team">
        <ProjectTeamFields project={project} form={form} onChange={onChange} disabled={disabled} />
      </ProjectFormGroup>

      <ProjectFormGroup title="Dates">
        <div className="grid gap-4 sm:grid-cols-2">
          <DatePicker
            label="Start date"
            value={form.startDate}
            onChange={(day) => changeField("startDate", day)}
            clearable
            onClear={() => changeField("startDate", "")}
            disabled={disabled}
          />
          <DatePicker
            label="Due date"
            value={form.etaDate}
            onChange={(day) => changeField("etaDate", day)}
            clearable
            onClear={() => changeField("etaDate", "")}
            disabled={disabled}
          />
        </div>
      </ProjectFormGroup>
    </>
  );
}

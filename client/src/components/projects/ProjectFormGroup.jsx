// A part of a project form with its own title, such as "Team"
export function ProjectFormGroup({ title, description, children }) {
  return (
    <section className="space-y-section border-t pt-section first:border-t-0 first:pt-0">
      <div>
        <h3 className="section-title">{title}</h3>
        {description ? <p className="mt-1 text-xs text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

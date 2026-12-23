// The card around one section of the CRM settings. On a phone the actions stand next to the title and the text below them,
// only a search has a row of its own
export function CrmSettingsCard({ title, description, actions, children }) {
  return (
    <section className="overflow-hidden raised-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b max-sm:gap-y-2 px-4 py-3 sm:px-5">
        <div className="min-w-0 flex-1 basis-64 max-sm:contents">
          <h2 className="min-w-0 section-title max-sm:flex-1">{title}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground max-sm:order-1 max-sm:mt-0 max-sm:basis-full">{description}</p>
        </div>
        {actions ? <div className="flex flex-wrap gap-2 max-sm:has-[[type=search]]:order-2 max-sm:has-[[type=search]]:w-full">{actions}</div> : null}
      </div>
      <div className="px-4 py-3 sm:px-5">{children}</div>
    </section>
  );
}

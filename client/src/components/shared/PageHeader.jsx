import { BackLink } from "@/components/shared/BackLink";

// The top of a page: a link back, the one main title, a line of text and the actions. back: { to, label }
export function PageHeader({ heading, description, back, actions }) {
  return (
    <header className="space-y-2">
      {back ? <BackLink {...back} /> : null}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="page-title">{heading}</h1>
          {description ? <p className="mt-2 max-w-2xl text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2 lg:justify-end">{actions}</div> : null}
      </div>
    </header>
  );
}

// What has to happen next: the last row of a top card (DetailHero). title: the small line, children: what it is.
// button: the main button, or several
export function DetailNextStep({ title = "Next step", button, children }) {
  return (
    <section aria-label={title} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-60">
        <h2 className="text-xs text-muted-foreground">{title}</h2>
        <div className="mt-0.5 font-semibold wrap-anywhere">{children}</div>
      </div>
      {button}
    </section>
  );
}

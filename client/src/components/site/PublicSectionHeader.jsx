// The title and text above a section of the public website
export function PublicSectionHeader({ title, text }) {
  return (
    <div className="max-w-2xl space-y-3">
      <h2 className="text-2xl leading-tight font-semibold text-balance sm:text-3xl">{title}</h2>
      {text ? <p className="text-base leading-relaxed text-pretty text-muted-foreground">{text}</p> : null}
    </div>
  );
}

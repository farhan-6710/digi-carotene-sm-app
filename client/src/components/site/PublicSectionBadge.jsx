// The small coloured label above a section title
export function PublicSectionBadge({
  label,
  icon,
}) {
  return (
    <div
      className="inline-flex items-center gap-2 rounded-md border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary"
    >
      {icon}
      {label}
    </div>
  );
}

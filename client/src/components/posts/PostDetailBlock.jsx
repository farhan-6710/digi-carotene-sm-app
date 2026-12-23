// Label above a multi-line value (scripts, notes) in the post content card.
export function PostDetailBlock({ label, value }) {
  return (
    <div className="space-y-1.5 px-5 py-3 sm:px-6">
      <p className="text-xs font-semibold text-muted-foreground">{label}</p>
      <div className="text-sm leading-relaxed break-words whitespace-pre-wrap text-foreground">{value}</div>
    </div>
  );
}

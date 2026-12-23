// A labelled detail: the input while editing, else the value or an italic "empty" note.
export function ContentDetailField({ label, editing, input, view, emptyText }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold text-muted-foreground">{label}</p>
      {editing ? input : view || <p className="text-sm text-muted-foreground/60 italic">{emptyText}</p>}
    </div>
  );
}

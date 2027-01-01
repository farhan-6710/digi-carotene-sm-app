// The page of one record below its top card: the work on the left, the quiet facts on the right.
// On a small screen the facts stand below the work
export function DetailColumns({ children, side }) {
  return (
    <div className="grid items-start gap-section lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-section">{children}</div>
      <aside className="min-w-0 space-y-section">{side}</aside>
    </div>
  );
}

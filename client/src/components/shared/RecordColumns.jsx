// The page of one record below its top card: the work on the left, the quiet facts on the right.
// On a small screen the facts stand below the work
export function RecordColumns({ children, side }) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-5">{children}</div>
      <aside className="min-w-0 space-y-5">{side}</aside>
    </div>
  );
}

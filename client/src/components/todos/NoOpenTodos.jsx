import { DashboardEmpty } from "@/components/dashboard/DashboardEmpty";

// The low row when no to-do is open: all done, none written yet, or none found
export function NoOpenTodos({ isSearching, hasDone }) {
  if (isSearching) return <p className="px-card py-4 text-muted-foreground">No open to-do matches that search.</p>;

  return (
    <DashboardEmpty picture={hasDone ? "all-caught-up" : "no-todos"}>
      <span className="font-semibold text-foreground">{hasDone ? "All done." : "Nothing on your list."}</span> Write down what
      you don't want to forget.
    </DashboardEmpty>
  );
}

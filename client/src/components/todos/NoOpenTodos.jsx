import { m } from "framer-motion";
import { CircleCheck } from "lucide-react";

// In the middle of the card when no to-do is open: all done, none written yet, or none found
export function NoOpenTodos({ isSearching, hasDone }) {
  if (isSearching) return <p className="px-4 py-8 text-center text-muted-foreground">No open to-do matches that search.</p>;

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 text-center text-muted-foreground">
      <m.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", duration: 0.5 }}>
        <CircleCheck className="mb-2 size-8 text-brand" aria-hidden="true" />
      </m.span>
      <p className="font-semibold text-foreground">{hasDone ? "All done" : "Nothing on your list"}</p>
      <p>Write down what you don't want to forget.</p>
    </div>
  );
}

import { m } from "framer-motion";

import { Illustration } from "@/components/shared/Illustration";

// In the middle of the card when no to-do is open: all done, none written yet, or none found
export function NoOpenTodos({ isSearching, hasDone }) {
  if (isSearching) return <p className="px-4 py-8 text-center text-muted-foreground">No open to-do matches that search.</p>;

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 text-center text-muted-foreground">
      <m.span className="mb-3" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", duration: 0.5 }}>
        <Illustration name={hasDone ? "all-caught-up" : "no-todos"} />
      </m.span>
      <p className="font-semibold text-foreground">{hasDone ? "All done" : "Nothing on your list"}</p>
      <p>Write down what you don't want to forget.</p>
    </div>
  );
}

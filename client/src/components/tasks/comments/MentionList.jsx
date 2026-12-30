import { cn } from "@/lib/utils";

// The people to mention, below the box of a comment while an @ is typed
export function MentionList({ options, activeIndex, onChoose }) {
  if (options.length === 0) return null;

  return (
    <ul
      role="listbox"
      aria-label="People to mention"
      className="absolute inset-x-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-xl border border-border bg-popover py-1 shadow-floating"
    >
      {options.map((person, index) => (
        <li
          key={person.id}
          role="option"
          aria-selected={index === activeIndex}
          className={cn(
            "cursor-pointer truncate px-3 py-2 font-medium",
            index === activeIndex ? "bg-secondary text-secondary-foreground" : "hover:bg-muted",
          )}
          // Not onClick: a click would take the focus out of the box first
          onMouseDown={(event) => {
            event.preventDefault();
            onChoose(person);
          }}
        >
          @{person.member_name}
        </li>
      ))}
    </ul>
  );
}

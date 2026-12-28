import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";

// The search field above a table
export function TableSearchInput({
  value,
  onChange,
  placeholder,
  disabled = false,
}) {
  return (
    <div className="relative min-w-0 flex-1 sm:w-56 sm:flex-none">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        type="search"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        size="sm"
        className="pl-9"
        aria-label={placeholder}
      />
    </div>
  );
}

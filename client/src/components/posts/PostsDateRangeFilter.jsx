import { useState } from "react";

import { DateRangePicker } from "@/components/shared/DateRangePicker";
import { checkPickedRange, formatListRangeLabel } from "@/utils/posts/postsListDateRangeUtils";

// Picks the days that the list shows. Nothing changes until "Apply". onChange gets { from, to }, or null to clear it
export function PostsDateRangeFilter({ range, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [pickedRange, setPickedRange] = useState();
  const [error, setError] = useState(null);

  // Opening starts from the days that are used now
  const changeOpen = (open) => {
    if (open) {
      setPickedRange(range);
      setError(null);
    }
    setIsOpen(open);
  };

  const apply = () => {
    const checked = checkPickedRange(pickedRange);
    if (!checked.ok) return setError(checked.error);
    setIsOpen(false);
    onChange(checked.value);
  };

  return (
    <DateRangePicker
      open={isOpen}
      onOpenChange={changeOpen}
      range={pickedRange}
      rangeLabel={formatListRangeLabel(range)}
      isActive={Boolean(range)}
      onRangeChange={(picked) => {
        setPickedRange(picked);
        setError(null);
      }}
      onApply={apply}
      onClear={() => {
        setIsOpen(false);
        onChange(null);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        apply();
      }}
      error={error}
    />
  );
}

import {
  endOfDay,
  endOfMonth,
  format,
  startOfDay,
  startOfMonth,
  subMonths,
} from "date-fns";

// The first and last day of the chosen period, or null for "All"
export function resolveDateFiltersRange(filter, referenceDate = new Date()) {
  const today = endOfDay(referenceDate);

  if (filter.mode === "all") {
    return null;
  }

  if (filter.mode === "range") {
    return {
      from: startOfDay(filter.from),
      to: endOfDay(filter.to),
    };
  }

  if (filter.period === "this_month") {
    return {
      from: startOfMonth(today),
      to: endOfMonth(today),
    };
  }

  if (filter.period === "last_month") {
    const lastMonth = subMonths(today, 1);
    return {
      from: startOfMonth(lastMonth),
      to: endOfMonth(lastMonth),
    };
  }

  // Last 3 calendar months through end of current month (includes future posts).
  return {
    from: startOfMonth(subMonths(today, 2)),
    to: endOfMonth(today),
  };
}

// The chosen period in words, for the text above numbers
export function formatDateFiltersLabel(filter) {
  if (filter.mode === "all") {
    return "All";
  }

  if (filter.mode === "period") {
    const labels = {
      this_month: "This Month",
      last_month: "Last Month",
      last_3_months: "Last 3 Months",
    };
    return labels[filter.period];
  }

  if (format(filter.from, "yyyy-MM-dd") === format(filter.to, "yyyy-MM-dd")) {
    return format(filter.from, "MMM d, yyyy");
  }

  return `${format(filter.from, "MMM d, yyyy")} – ${format(filter.to, "MMM d, yyyy")}`;
}

// The text on the calendar button: the chosen days, or what the button does
export function formatDateFiltersRangeButtonLabel(filter) {
  if (filter.mode === "range") {
    return formatDateFiltersLabel(filter);
  }

  return "Date range";
}

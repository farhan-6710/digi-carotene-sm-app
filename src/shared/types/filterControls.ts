import type { ReactNode } from "react";

export type FilterMenuOption = { value: string; label: string };

export type FilterMenuProps = {
  label: string;
  options: FilterMenuOption[];
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
};

export type FilterSelectProps<T extends string> = {
  label: string;
  value: T;
  options: readonly T[];
  optionLabel: (option: T) => string;
  onChange: (value: T) => void;
  disabled?: boolean;
  /** Highlights the trigger when the value is not the default. */
  isActive?: boolean;
};

export type ListingMoreFiltersProps = {
  children: ReactNode;
  activeCount: number;
};

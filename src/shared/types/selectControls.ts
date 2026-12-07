import type { ReactNode } from "react";

export type MultiSelectOption = {
  value: string;
  label: string;
  /** Optional subset heading shown above this option in the list. */
  group?: string;
};

export type MultiSelectProps = {
  id?: string;
  value: string[];
  onChange: (value: string[]) => void;
  options: MultiSelectOption[];
  isLoading?: boolean;
  disabled?: boolean;
  label?: string;
  placeholder?: string;
  emptyMessage?: string;
  excludeValues?: string[];
  /** Shown on selected chips when the option label is not in `options` yet. */
  fallbackSelectedLabel?: string;
  onOpenChange?: (open: boolean) => void;
};

export type ComboBoxOption = {
  value: string;
  label: string;
  icon?: ReactNode;
  /** Optional subset heading shown above this option in the list. */
  group?: string;
  /** Trailing label (e.g. colored platform name). */
  badge?: ReactNode;
};

export type ComboBoxMode = "text" | "value";

export type ComboBoxProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: ComboBoxOption[];
  isLoading?: boolean;
  disabled?: boolean;
  placeholder?: string;
  listTitle?: string;
  emptyMessage?: string;
  noMatchMessage?: string;
  /**
   * `text` — input value is free text; picking an option sets the label.
   * `value` — value is the selected option id; input shows the label when closed.
   */
  mode?: ComboBoxMode;
  onOpenChange?: (open: boolean) => void;
  /** Always open below the input and shrink to fit (forms inside modals). */
  openDownward?: boolean;
};

/** A list row: either a group heading or an option. */
export type OptionRow<T> = { type: "group"; label: string } | { type: "option"; option: T };

export type ComboBoxRow = OptionRow<ComboBoxOption>;

export type ComboBoxOptionListProps = {
  rows: ComboBoxRow[];
  isLoading: boolean;
  hasOptions: boolean;
  emptyMessage: string;
  noMatchMessage: string;
  isSelected: (option: ComboBoxOption) => boolean;
  onPick: (option: ComboBoxOption) => void;
};

export type SelectionMarkProps = {
  checked: boolean;
  partial?: boolean;
};

export type MultiSelectListProps = {
  rows: OptionRow<MultiSelectOption>[];
  value: string[];
  isLoading: boolean;
  emptyMessage: string;
  showSelectAll: boolean;
  allSelected: boolean;
  someSelected: boolean;
  selectedCount: number;
  onToggleAll: () => void;
  onToggle: (optionValue: string) => void;
};

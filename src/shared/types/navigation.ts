import type { LucideIcon } from "lucide-react";
import type { ComponentType, ReactNode } from "react";

export type BackLinkButtonProps = {
  to: string;
  label: string;
};

export type DetailRowProps = {
  label: string;
  value: ReactNode;
};

export type MobileColumnLabelProps = {
  label: string;
};

export type UnderlineTabItem = { id: string; label: string; to: string; icon?: LucideIcon };

export type UnderlineTabsProps = {
  /** Accessible name of the tab bar. */
  label: string;
  items: UnderlineTabItem[];
  activeId: string | undefined;
};

/** Lucide icons and the brand SVG icons both fit. */
type SegmentIcon = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" }>;

export type SegmentItem<T extends string> = { id: T; label: string; icon?: SegmentIcon; count?: number; disabled?: boolean };

export type SegmentedControlProps<T extends string> = {
  label: string;
  items: readonly SegmentItem<T>[];
  value: T;
  onChange: (id: T) => void;
  /** sm: inside cards and dialogs · md (default): page toolbars · lg: page-header filter bars (DateFiltersTwo). */
  size?: "sm" | "md" | "lg";
  /** Extra control after a divider inside the same pill (e.g. a date range button). */
  children?: ReactNode;
};

export type ProfileCardHeaderProps = {
  /** Small uppercase label above the title, e.g. "Project profile". */
  eyebrow: string;
  title: string;
  /** Badges or a description under the title. */
  children?: ReactNode;
  /** Buttons on the right (edit, share, links). */
  actions?: ReactNode;
};

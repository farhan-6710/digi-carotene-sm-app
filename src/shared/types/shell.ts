import type { ReactNode } from "react";

import type { ShellNavIconKey } from "@/shared/constants/shellNavIcons";

export type ShellNavSubItem = {
  label: string;
  to: string;
  /** Red count pill (hidden when 0 / undefined). */
  badge?: number;
};

export type ShellNavItem = {
  label: string;
  to: string;
  icon: ShellNavIconKey;
  /** When present, the item renders as an expandable group with sub-links. */
  children?: ShellNavSubItem[];
  /** Red count pill (hidden when 0 / undefined). */
  badge?: number;
};

export type ShellNavBadgeProps = {
  count?: number;
  collapsed?: boolean;
};

export type ShellQuickAction = {
  title: string;
  description: string;
  buttonLabel: string;
  buttonTo: string;
};

export type ShellSidebarConfig = {
  homeLink: string;
  initials: string;
  brandName: string;
  brandSubtitle?: string;
  nav: ShellNavItem[];
  quickAction?: ShellQuickAction;
  searchPlaceholder?: string;
};

export type ShellSidebarContentProps = {
  config: ShellSidebarConfig;
  collapsed: boolean;
  onNavigate?: () => void;
};

export type ShellSidebarProps = {
  config: ShellSidebarConfig;
  collapsed: boolean;
};

export type ShellMobileNavSheetProps = {
  config: ShellSidebarConfig;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sheetDescription: string;
};

export type PortalUserHeaderMenuProps = {
  accountPath: string;
  settingsPath?: string;
};

export type AppShellLayoutProps = {
  sidebarConfig: ShellSidebarConfig;
  /** When set, shows the user avatar menu (account, settings, sign out). */
  accountPath?: string;
  settingsPath?: string;
  headerCenter?: ReactNode;
  headerActions?: ReactNode;
  mobileNavDescription: string;
};

/** One flat row in the nav search results. */
export type ShellNavSearchEntry = Pick<ShellNavItem, "label" | "to" | "icon">;

export type ShellNavSearchProps = {
  nav: ShellNavItem[];
  placeholder?: string;
  className?: string;
};

export type ShellNavLinkProps = {
  item: ShellNavItem;
  isActive: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
};

export type ShellNavGroupProps = {
  item: ShellNavItem;
  collapsed: boolean;
  activePath: string;
  onNavigate?: () => void;
};

export type ShellBrandLinkProps = {
  config: ShellSidebarConfig;
  collapsed: boolean;
  onNavigate?: () => void;
};

export type ShellQuickActionCardProps = {
  action: ShellQuickAction;
  onNavigate?: () => void;
};

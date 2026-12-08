import type { ReactNode, WheelEventHandler } from "react";

import type { StatCardItem } from "@/shared/types/statsCards";
import type { SocialLinkMap } from "@/shared/constants/socialPlatforms";

export type ConfirmationModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: "default" | "destructive";
  loading?: boolean;
  /** Optional form fields or extra content between description and actions. */
  children?: ReactNode;
  onConfirm: () => void | Promise<void>;
};

export type ImagePreviewModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  src: string;
  alt?: string;
};

export type PageHeaderProps = {
  heading?: string;
  description?: string;
  backButton?: ReactNode;
  actions?: ReactNode;
};

export type StatsCardsProps = {
  cards: StatCardItem[];
  isLoading?: boolean;
};

export type SocialPlatformButtonsProps = {
  socials: SocialLinkMap | null;
  className?: string;
};

export type LoadingSpinnerProps = {
  size?: "sm" | "md" | "lg";
  className?: string;
};

export type CenteredLoadingProps = {
  className?: string;
};

export type TableLoadingStateProps = {
  minHeight?: number;
};

export type ErrorBannerProps = {
  message: string;
  /** Shows a Retry button when set. */
  onRetry?: () => void;
};

export type PageShellProps = {
  heading: string;
  description: string;
  actions?: ReactNode;
  error?: string | null;
  onRetry?: () => void;
  children: ReactNode;
  dialog?: ReactNode;
};

export type PageContentProps = {
  className?: string;
  children: ReactNode;
};

export type MemberInitialsAvatarProps = {
  name: string;
  size?: "sm" | "md";
  className?: string;
};

export type DetailPageLoadingProps = {
  backButton?: ReactNode;
};

/**
 * Scroll window for tall card/column lists. Tables should keep using
 * DirectoryTable pagination instead.
 */
export type VirtualizedListProps<T> = {
  items: T[];
  /** Estimated row height in px, used only until a row is measured. */
  estimateSize: number;
  getItemKey: (item: T, index: number) => string;
  children: (item: T, index: number) => ReactNode;
  className?: string;
  overscan?: number;
  empty?: ReactNode;
  onWheel?: WheelEventHandler<HTMLDivElement>;
};

export type ThemeModeToggleProps = {
  className?: string;
};

export type PhantomProps = { children: ReactNode };

export type RowsSkeletonProps = { rows?: number; className?: string };

export type ChartSkeletonProps = { count?: number; chartClassName?: string };

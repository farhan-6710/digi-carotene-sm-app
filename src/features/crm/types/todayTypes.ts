import type { useTodayPage } from "@/features/crm/hooks/useTodayPage";
import type { MyDaySectionsProps } from "@/features/crm/types/myDayComponents";
import type { Lead } from "@/features/crm/types/types";

/** "me", "all", or one team member id (managers only). */
export type TodayScope = string;

export type TodayTab = "todo" | "activity";

export type TodayPageProps = { today: ReturnType<typeof useTodayPage> };

/** `limit` trims a long list and notes how many were left out. */
export type TodayLeadListProps = { title: string; empty: string; leads: Lead[]; limit?: number };

export type TodayGlanceProps = TodayPageProps;

export type TodayContentProps = TodayPageProps &
  Pick<MyDaySectionsProps, "onLog" | "onLogNew" | "onReschedule">;

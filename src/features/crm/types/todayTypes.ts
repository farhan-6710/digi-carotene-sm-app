import type { useTodayPage } from "@/features/crm/hooks/useTodayPage";
import type { MyDaySectionsProps } from "@/features/crm/types/myDayComponents";
import type { Lead } from "@/features/crm/types/types";

/** "me", "all", or one team member id (managers only). */
export type TodayScope = string;

export type TodayTab = "todo" | "activity";

export type TodayPageProps = { today: ReturnType<typeof useTodayPage> };

export type TodayLeadListProps = { title: string; empty: string; leads: Lead[] };

export type TodayContentProps = TodayPageProps &
  Pick<MyDaySectionsProps, "onLog" | "onLogNew" | "onReschedule">;

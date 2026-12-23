import { NEXT_SHOOTS_DAYS } from "@/constants/dashboard/dashboard";
import { daysFromToday } from "@/utils/dashboard/dayText";

// The production plans whose shoot is today or in the next days
export const getNextShoots = (plans, now = new Date()) =>
  plans.filter((plan) => {
    const days = daysFromToday(plan.shoot_date, now);
    return days >= 0 && days <= NEXT_SHOOTS_DAYS;
  });

import { CalendarDays, Camera, CircleCheck, Send } from "lucide-react";

import { StatsCards } from "@/components/shared/StatsCards";
import { CLIENT_BOOKED_SHOOTS_PATH, CLIENT_POSTED_PATH } from "@/constants/client-portal/listChoices";
import { CLIENT_POSTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { countPostedThisMonth, groupClientPosts } from "@/utils/client-portal/clientPosts";
import { countUpcomingShoots } from "@/utils/shoot-bookings/shootBookingListUtils";

// The four numbers on Home. A card opens the list that it counts. A list that did not load shows "—", never 0
export function ClientNumbers({ posts, bookings }) {
  const groups = posts.data ? groupClientPosts(posts.data) : null;
  const cards = [
    {
      id: "month",
      icon: Send,
      label: "Posted",
      value: posts.data ? countPostedThisMonth(posts.data) : "—",
      description: "this month",
      href: CLIENT_POSTED_PATH,
    },
    {
      id: "posted",
      icon: CircleCheck,
      label: "Posted",
      value: groups?.posted.length ?? "—",
      description: "in total",
      href: CLIENT_POSTED_PATH,
    },
    {
      id: "coming",
      icon: CalendarDays,
      label: "Coming up",
      value: groups?.coming.length ?? "—",
      description: "posts planned",
      href: CLIENT_POSTS_PATH,
    },
    {
      id: "shoots",
      icon: Camera,
      label: "Shoots",
      value: bookings.data ? countUpcomingShoots(bookings.data) : "—",
      description: "booked",
      href: CLIENT_BOOKED_SHOOTS_PATH,
    },
  ];

  return <StatsCards cards={cards} isLoading={posts.isPending || bookings.isPending} />;
}

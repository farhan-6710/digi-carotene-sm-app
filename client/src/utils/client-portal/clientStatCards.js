import {
  CLIENT_POSTS_PATH,
  CLIENT_PRODUCTION_PLANNER_PATH,
  CLIENT_PROJECTS_PATH,
  CLIENT_SHOOT_BOOKINGS_PATH,
} from "@/constants/routes/clientPortalRoutes";
import { countUpcomingShoots } from "@/utils/shoot-bookings/shootBookingListUtils";

const NOT_LOADED = "—";

// The number cards of the client portal. A list that did not load is undefined: its cards show "—", never 0
export function buildClientStatCards({ posts, smProjects, devProjects, otherProjects, plans, bookings }) {
  const countPosts = (status) =>
    posts ? String(posts.filter((post) => post.status === status).length) : NOT_LOADED;
  const hasProjects = smProjects && devProjects && otherProjects;

  return [
    {
      id: "client-total-posts",
      label: "Total posts",
      value: posts ? String(posts.length) : NOT_LOADED,
      description: "All content for your brand",
      href: CLIENT_POSTS_PATH,
    },
    {
      id: "client-scheduled",
      label: "Scheduled",
      value: countPosts("scheduled"),
      description: "Waiting to go live",
      href: CLIENT_POSTS_PATH,
    },
    {
      id: "client-posted",
      label: "Posted",
      value: countPosts("posted"),
      description: "Published successfully",
      href: CLIENT_POSTS_PATH,
    },
    {
      id: "client-editing",
      label: "Editing",
      value: countPosts("editing"),
      description: "Being prepared by the team",
      href: CLIENT_POSTS_PATH,
    },
    {
      id: "client-awaiting-approval",
      label: "Awaiting approval",
      value: countPosts("sent_for_approval"),
      description: "Sent to you for review",
      href: CLIENT_POSTS_PATH,
    },
    {
      id: "client-projects",
      label: "Projects",
      value: hasProjects ? String(smProjects.length + devProjects.length + otherProjects.length) : NOT_LOADED,
      description: "Social, development, and other work",
      href: CLIENT_PROJECTS_PATH,
    },
    {
      id: "client-plans",
      label: "Production plans",
      value: plans ? String(plans.length) : NOT_LOADED,
      description: "Review content and client approval",
      href: CLIENT_PRODUCTION_PLANNER_PATH,
    },
    {
      id: "client-upcoming-shoots",
      label: "Upcoming shoots",
      value: bookings ? String(countUpcomingShoots(bookings)) : NOT_LOADED,
      description: "Booked shoot slots",
      href: CLIENT_SHOOT_BOOKINGS_PATH,
    },
  ];
}

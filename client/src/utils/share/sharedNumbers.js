import { CalendarClock, Camera, CircleCheck, Hourglass, Pencil } from "lucide-react";

import { isAllApproved, isOpenContent } from "@/utils/production-plans/contentStatus";

// The headline numbers of a shared project. Every post is in exactly one of them
export function buildSharedPostCards(posts) {
  const posted = posts.filter((post) => post.status === "posted").length;
  const scheduled = posts.filter((post) => post.status === "scheduled").length;
  return [
    { id: "posted", icon: CircleCheck, label: "Posted", value: posted, description: "Online now" },
    { id: "scheduled", icon: CalendarClock, label: "Scheduled", value: scheduled, description: "Ready to go out" },
    { id: "making", icon: Pencil, label: "In the making", value: posts.length - posted - scheduled, description: "Editing or approval" },
  ];
}

// The headline numbers of a shared plan. Every content is in exactly one of them
export function buildSharedContentCards(contents) {
  const open = contents.filter(isOpenContent);
  const ready = open.filter(isAllApproved).length;
  return [
    { id: "approval", icon: Hourglass, label: "In approval", value: open.length - ready, description: "Not approved by everyone yet" },
    { id: "ready", icon: Camera, label: "Ready to shoot", value: ready, description: "Approved by everyone" },
    { id: "shot", icon: CircleCheck, label: "Shot", value: contents.length - open.length, description: "The shoot is done" },
  ];
}

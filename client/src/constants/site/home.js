import { CalendarDays, Camera, ChartLine } from "lucide-react";

import { BRAND } from "@/constants/shared/brand";

export const HOME_HERO = {
  eyebrow: BRAND.tagline,
  title: "Your social media, content and ads, run by one team",
  text: "We plan, shoot and publish for your brand, run your ads and show you the results. You approve the content before we shoot it.",
  audience: "For local brands that start on social media, and for companies with several channels.",
};

// How we work. The order counts: the bar of a step is filled up to its number
export const WORK_STEPS = [
  { title: "Plan", text: "We agree on topics, formats and dates, and put them in one plan." },
  { title: "Approve", text: "You read every idea and script, and approve it or ask for changes." },
  { title: "Shoot", text: "You book a time that suits you. We shoot and edit." },
  { title: "Publish and report", text: "Posts go out on the planned days, and you see how they did." },
];

export const PORTAL_FEATURES = [
  { icon: CalendarDays, title: "Your posts", text: "What is coming, on which day, and how far it is." },
  { icon: Camera, title: "Plans and shoots", text: "Approve content and book a shoot, without emails back and forth." },
  { icon: ChartLine, title: "Your results", text: "The numbers of your social media and ads in one place." },
];

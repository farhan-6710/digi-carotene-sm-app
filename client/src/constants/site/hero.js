import { BRAND } from "@/constants/shared/brand";
import { companyContact } from "@/constants/shared/companyContact";

export const heroContent = {
  eyebrow: BRAND.tagline,
  title: `Grow your brand with ${BRAND.name}`,
  description: BRAND.positioning,
  primaryCta: { label: "Explore Services", to: "#services" },
  secondaryCta: { label: "About Our Agency", to: "/about" },
};

export const heroChartData = [
  { day: "Day 1", current: 4, previous: 3 },
  { day: "Day 5", current: 6, previous: 5 },
  { day: "Day 10", current: 3, previous: 4 },
  { day: "Day 15", current: 8, previous: 6 },
  { day: "Day 20", current: 12, previous: 7 },
  { day: "Day 25", current: 10, previous: 9 },
  { day: "Day 30", current: 16, previous: 11 },
];

export const heroDashboardMeta = {
  eyebrow: "Service Management",
  title: BRAND.name,
  url: companyContact.domain,
  performanceLabel: "Publishing Performance",
  performanceDelta: "+18.5%",
  stats: [
    {
      label: "Team Members",
      value: "12",
      sublabel: "Active specialists",
      icon: "UserRound",
      color: "primary",
    },
    {
      label: "Total Clients",
      value: "24",
      sublabel: "Registered brands",
      icon: "Users",
      color: "accent",
    },
  ],
};

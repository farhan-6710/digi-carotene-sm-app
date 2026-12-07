import type {
  PortalCardItem,
  PortalFeatureIcon,
} from "@/features/public/types/types";
import { AUTH_FORM_TYPES } from "@/features/auth/constants/auth";
import { buildAuthUrl } from "@/features/auth/utils/authUrlParams";
import { BRAND } from "@/shared/constants/brand";

const CLIENT_FEATURE_ICONS: PortalFeatureIcon[] = [
  "Clock",
  "CheckCircle2",
  "Activity",
];
const TEAM_FEATURE_ICONS: PortalFeatureIcon[] = [
  "Layers",
  "UserRound",
  "Flame",
];

export const portalsSectionContent = {
  badge: "Portals",
  title: "Dedicated workspaces for everyone",
  description: `Registered brands use the client portal to follow their content schedule. ${BRAND.name} team use the team portal to manage clients, projects, and posts.`,
} as const;

export const portalCards: PortalCardItem[] = [
  {
    id: "client",
    title: BRAND.portals.client.label,
    subtitle: BRAND.portals.client.subtitle,
    description: BRAND.portals.client.description,
    features: BRAND.portals.client.features.map((feature, index) => ({
      icon: CLIENT_FEATURE_ICONS[index] ?? "Activity",
      label: feature.name,
    })),
    ctaLabel: "Sign in",
    ctaTo: buildAuthUrl(AUTH_FORM_TYPES.login),
    variant: "primary",
  },
  {
    id: "team",
    title: BRAND.portals.team.label,
    subtitle: BRAND.portals.team.subtitle,
    description: BRAND.portals.team.description,
    features: BRAND.portals.team.features.map((feature, index) => ({
      icon: TEAM_FEATURE_ICONS[index] ?? "Activity",
      label: feature.name,
    })),
    ctaLabel: "Sign in",
    ctaTo: buildAuthUrl(AUTH_FORM_TYPES.login),
    variant: "accent",
  },
];

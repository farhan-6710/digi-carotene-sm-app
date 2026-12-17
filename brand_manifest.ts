/**
 * Single source of truth for brand values. Plain data, no secrets; unknown values are "TBD".
 * `colors` and `fonts` are mirrored as CSS tokens in src/index.css: change both together.
 * `portals.*.routeBase` is documentation only; routing uses src/shared/constants/routes.ts.
 */
export const BRAND = {
  name: "Digi Carotene",
  tagline: "Digital Marketing Agency",
  description: "Full-service digital marketing with a unified workspace to manage clients, projects, content calendars, and publishing.",
  shortDescription: "Digi Carotene — digital marketing agency service management for clients, projects, content calendars, and team workflows.",
  positioning: "Strategy, content calendars, and social campaigns — managed in one service workspace for our team and your brand.",
  audience: "TBD",
  voice: "TBD",
  assistant: { name: "Pulse" },
  siteUrl: "https://digicarotene.in",
  domain: "digicarotene.in",
  contact: {
    phone: "+91 99598 20874",
    whatsApp: "+91 93986 82206",
    email: "info@digicarotene.com",
    address: "Dwaraka Pride, Plot No. 4/1, Survey No. 64, Huda Techno Enclave, HITEC City, Madhapur, Hyderabad 500081",
    hours: "Mon–Sat, 10 am–7 pm",
  },
  socials: {
    facebook: "https://www.facebook.com/digicarotene/",
    instagram: "https://www.instagram.com/digicarotene/",
    linkedin: "https://www.linkedin.com/company/digicarotene/",
  },
  logo: {
    favicon: { light: "/favicon.ico", dark: "/favicon.ico" },
    appleTouch: "TBD",
  },
  colors: {
    light: { primary: "#028595", accent: "#e25505" },
    dark: { primary: "#00b6cf" },
    charts: ["#028595", "#1ba4b5", "#e25505", "#69c8d4", "#0f5c67"],
  },
  fonts: { sans: "Ovo", serif: "Ovo", mono: "Fira Code" },
  seo: {
    title: "Digi Carotene",
    description: "Digi Carotene — digital marketing agency service management for clients, projects, content calendars, and team workflows.",
    locale: "en",
    themeColor: "TBD",
    image: { url: "TBD", width: "TBD", height: "TBD", type: "TBD", alt: "TBD" },
  },
  portals: {
    team: {
      id: "team",
      key: "team",
      name: "Team Portal",
      label: "Team Portal",
      subtitle: "For Digi Carotene team",
      description: "Manage clients and projects, schedule posts, assign team members, and run analytics and reports across the agency.",
      routeBase: "/team-portal",
      features: [
        { name: "Clients, projects, and post calendar", description: "" },
        { name: "Team roles and project assignments", description: "" },
        { name: "Analytics, reports, and publishing tools", description: "" },
      ],
    },
    client: {
      id: "client",
      key: "client",
      name: "Client Portal",
      label: "Client Portal",
      subtitle: "For registered brands",
      description: "View your content calendar, track post status, and review account details for your brand.",
      routeBase: "/client-portal",
      features: [
        { name: "Scheduled posts and publishing status", description: "" },
        { name: "Read-only campaign overview", description: "" },
        { name: "Account and performance snapshot", description: "" },
      ],
    },
  },
} as const;

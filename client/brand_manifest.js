// Every brand value in one place. Plain data, no secrets; unknown values are "TBD".
// `colors` and `fonts` are also CSS tokens in src/index.css: change both together. There, primary is --brand and accent
// is --attention. --primary and --accent are one step darker, for buttons with text
export const BRAND = {
  name: "Digi Carotene",
  tagline: "Digital Marketing Agency",
  description: "Full-service digital marketing with a unified workspace to manage clients, projects, content calendars, and publishing.",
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
  // Files in public/, all made from brand/logo-source.png. index.html names the two icons itself
  logo: {
    mark: "/brand/logo-mark.png",
    horizontal: "/brand/logo-horizontal.png",
    favicon: "/favicon.ico",
    appleTouchIcon: "/icons/apple-touch-icon.png",
  },
  colors: {
    light: { primary: "#028595", accent: "#e25505" },
    dark: { primary: "#00b6cf" },
    charts: ["#028595", "#7a3f9d", "#6f9a2f", "#c04a86", "#3558b8"],
  },
  fonts: { sans: "Ovo", logo: "Merriweather" },
  seo: {
    title: "Digital marketing agency in Hyderabad | Digi Carotene",
    description: "Digi Carotene is a digital marketing agency in Hyderabad. One team plans, shoots and publishes your content, runs your ads and shows you the results.",
    locale: "en",
    themeColor: "#028595",
    image: {
      url: "/brand/share-image.png",
      width: "1200",
      height: "630",
      type: "image/png",
      alt: "Digi Carotene, digital marketing agency in Hyderabad",
    },
  },
  portals: {
    team: {
      label: "Team Portal",
      subtitle: "For Digi Carotene team",
      description: "Manage clients and projects, schedule posts, assign team members, and run analytics and reports across the agency.",
      features: [
        { name: "Clients, projects, and post calendar" },
        { name: "Team roles and project assignments" },
        { name: "Analytics, reports, and publishing tools" },
      ],
    },
    client: {
      label: "Client Portal",
      subtitle: "For registered brands",
      description: "View your content calendar, track post status, and review account details for your brand.",
      features: [
        { name: "Scheduled posts and publishing status" },
        { name: "Read-only campaign overview" },
        { name: "Account and performance snapshot" },
      ],
    },
  },
};

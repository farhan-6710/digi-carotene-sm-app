// Every brand value in one place. Plain data, no secrets; unknown values are "TBD".
// `colors` are the exact colours of the logo. The tokens in src/index.css come from them: --primary and --accent are one
// step darker, so that white text on a button is readable, and --attention is the exact orange. `fonts` are tokens there
// too: change both together
export const BRAND = {
  name: "Digi Carotene",
  tagline: "Digital Marketing Agency",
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
};

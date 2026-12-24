// Every brand value in one place. Plain data, no secrets; unknown values are "TBD".
// Colours and fonts are not here: they are tokens in src/index.css.
// The server can't read this file on Render. Its copy is server/lib/brand.js, and a server test compares the two
export const BRAND = {
  name: "Digi Carotene",
  tagline: "Digital marketing agency in Hyderabad",
  audience: "TBD",
  voice: "TBD",
  assistant: { name: "Pulse" },
  siteUrl: "https://digicarotene.in",
  domain: "digicarotene.in",
  // An admin of the team portal needs an email address of one of these
  emailDomains: ["digicarotene.com", "digicarotene.in"],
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
  // Files in public/, all made from brand/logo-source.png
  logo: {
    mark: "/brand/logo-mark.png",
    horizontal: "/brand/logo-horizontal.png",
    favicon: "/favicon.ico",
    appleTouchIcon: "/icons/apple-touch-icon.png",
  },
  // For search engines and the preview of a link. vite.config.js puts it into index.html
  seo: {
    title: "Digital marketing agency in Hyderabad | Digi Carotene",
    description: "Digi Carotene is a digital marketing agency in Hyderabad. One team plans, shoots and publishes your content, runs your ads and shows you the results.",
    locale: "en",
    image: {
      url: "/brand/share-image.png",
      width: "1200",
      height: "630",
      type: "image/png",
      alt: "Digi Carotene, digital marketing agency in Hyderabad",
    },
  },
};

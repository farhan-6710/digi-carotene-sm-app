// Every brand value in one place. Plain data, no secrets.
// The other colours and the fonts are tokens in src/index.css.
// The server can't read this file on Render. Its copy is server/lib/brand.js, and a server test compares the two
const NAME = "Digi Carotene";
const TAGLINE = "Digital marketing agency in Hyderabad";
const DOMAIN = "digicarotene.in";

export const BRAND = {
  name: NAME,
  tagline: TAGLINE,
  // The teal of the logo. CSS can't read this file, so src/index.css has it too, as --chart-1
  color: "#028595",
  assistant: { name: "Pulse" },
  siteUrl: `https://${DOMAIN}`,
  domain: DOMAIN,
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
  // The logo as we got it. Every file below is made from it and lies in public/
  logoSource: "brand/logo-source.png",
  logo: {
    mark: "/brand/logo-mark.png",
    horizontal: "/brand/logo-horizontal.png",
    favicon: "/favicon.ico",
    appleTouchIcon: "/icons/apple-touch-icon.png",
    icon192: "/icons/icon-192.png",
    icon512: "/icons/icon-512.png",
  },
  // For search engines and the preview of a link. brandPlugin.js puts it into index.html
  seo: {
    title: `${TAGLINE} | ${NAME}`,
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

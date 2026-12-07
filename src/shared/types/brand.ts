export type BrandPortalFeature = {
  name: string;
  description: string;
};

export type BrandPortal = {
  id: string;
  key: string;
  name: string;
  label: string;
  subtitle: string;
  description: string;
  /** Documentation only — routing uses `shared/constants/routes.ts`. */
  routeBase: string;
  features: BrandPortalFeature[];
};

export type BrandContact = {
  phone: string;
  whatsApp: string;
  email: string;
  address: string;
  hours: string;
};

export type BrandManifest = {
  name: string;
  tagline: string;
  description: string;
  shortDescription: string;
  positioning: string;
  assistant: { name: string };
  siteUrl: string;
  contact: BrandContact;
  logo: {
    favicon: { light: string; dark: string };
    appleTouch: string;
  };
  seo: {
    title: string;
    description: string;
    locale: string;
    themeColor: string;
    image: {
      url: string;
      width: number | null;
      height: number | null;
      type: string;
      alt: string;
    };
  };
  portals: {
    team: BrandPortal;
    client: BrandPortal;
  };
};

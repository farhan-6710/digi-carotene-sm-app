export type GeoLocation = {
  countries?: string[];
  cities?: Array<{ name?: string }>;
  regions?: Array<{ name?: string }>;
};

export type Targeting = {
  geo_locations?: GeoLocation;
  age_min?: number;
  age_max?: number;
  custom_audiences?: Array<{ name?: string }>;
  flexible_spec?: Array<Record<string, Array<{ name?: string }>>>;
};

export type MetaAdsetTargeting = {
  optimization_goal?: string;
  targeting?: Targeting;
  publisher_platforms?: string[];
  facebook_positions?: string[];
  instagram_positions?: string[];
};

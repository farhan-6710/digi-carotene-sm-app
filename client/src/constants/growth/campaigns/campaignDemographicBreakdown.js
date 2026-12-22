// Placement is exclusive: picking it clears age/gender, and vice versa.
export const campaignDemographicBreakdownOptions = [
  { value: "age", label: "Age" },
  { value: "gender", label: "Gender" },
  { value: "placement", label: "Placement", exclusive: true },
];

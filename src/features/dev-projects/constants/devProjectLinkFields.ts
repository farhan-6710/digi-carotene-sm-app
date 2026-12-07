/** Environment link inputs in the dev project dialog, in display order. */
export const DEV_PROJECT_LINK_FIELDS = [
  { field: "repoUrl", label: "Repository URL", placeholder: "https://github.com/…" },
  { field: "stagingUrl", label: "Staging URL", placeholder: "https://staging.…" },
  { field: "productionUrl", label: "Production URL", placeholder: "https://…" },
] as const;

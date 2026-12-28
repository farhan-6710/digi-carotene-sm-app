import { useState } from "react";

import { getFirstLetter } from "@/utils/organisation/firstLetter";

// The small logo of an organisation. Without one, or when it does not load, the first letter of its name
export function OrganisationLogo({ organisation }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const { organisation_name, logo_url } = organisation;

  if (!logo_url || logo_url === failedUrl) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-md raised-icon [--face:var(--primary)] font-logo text-lg leading-none font-bold text-primary-foreground"
      >
        {getFirstLetter(organisation_name)}
      </span>
    );
  }

  return <img src={logo_url} alt="" onError={() => setFailedUrl(logo_url)} className="h-8 w-auto max-w-12 shrink-0 object-contain" />;
}

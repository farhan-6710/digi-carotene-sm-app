import { Link } from "react-router";

import { BRAND } from "@/constants/shared/brand";

// The logo in the public header
export function PublicHeaderLogo() {
  return (
    <Link to="/" className="shrink-0">
      <img src={BRAND.logo.horizontal} alt={BRAND.name} className="h-9 w-auto" />
    </Link>
  );
}

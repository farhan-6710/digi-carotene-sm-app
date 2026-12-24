import { Link } from "react-router";

import { BRAND } from "@/constants/shared/brand";
import { cn } from "@/lib/utils";

// The logo, which opens the home page. On the website, the sign-in pages and the shared pages
export function LogoLink({ className }) {
  return (
    <Link
      to="/"
      aria-label={`${BRAND.name}, home page`}
      className={cn("inline-flex shrink-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary", className)}
    >
      <img src={BRAND.logo.horizontal} alt="" width="884" height="192" className="h-9 w-auto" />
    </Link>
  );
}

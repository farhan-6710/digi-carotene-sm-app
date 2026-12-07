import type { BrandManifest } from "@/shared/types/brand";

// Repo-root JSON (owner decision) — the one allowed import outside `@/`.
import brandManifest from "../../../brandManifest.json";

/** Single source of truth for Digi Carotene brand copy and SEO. */
export const BRAND = brandManifest as BrandManifest;

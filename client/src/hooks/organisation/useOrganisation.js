import { useAuth } from "@/hooks/auth/useAuth";

// Until the server sends an organisation, nothing is named, and no page breaks
const NO_ORGANISATION = { id: null, organisation_name: "", logo_url: null };

// The organisation of the signed-in person: { id, organisation_name, logo_url }. It comes with the profile
export function useOrganisation() {
  const { profile } = useAuth();
  return profile?.organisation ?? NO_ORGANISATION;
}

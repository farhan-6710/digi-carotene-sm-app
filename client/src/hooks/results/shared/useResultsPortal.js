import { CLIENT_RESULTS_PORTAL, TEAM_RESULTS_PORTAL } from "@/constants/results/shared/resultsPortals";
import { useAuth } from "@/hooks/auth/useAuth";

// The addresses, titles and texts of the social media and ads pages in the open portal: team or client
export function useResultsPortal() {
  return useAuth().isClient ? CLIENT_RESULTS_PORTAL : TEAM_RESULTS_PORTAL;
}

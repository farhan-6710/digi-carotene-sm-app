import { useMutation } from "@tanstack/react-query";
import { Link2 } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { copyTextToClipboard } from "@/utils/shared/copyTextToClipboard";
import { getSiteOrigin } from "@/utils/shared/platform";
import { showToast } from "@/utils/shared/showToast";

// Copies the link that a guest can open without a login.
// createShareLink: gets the token from the server. buildPath: the address of the shared page
export function ShareLinkButton({ canShare, createShareLink, buildPath }) {
  const copyLink = useMutation({
    mutationFn: async () => {
      const { share_token } = await createShareLink();
      await copyTextToClipboard(`${getSiteOrigin()}${buildPath(share_token)}`);
    },
    onSuccess: () => showToast("success", "Share link copied."),
    onError: (error) => showToast("error", "Could not copy share link.", { description: error.message }),
  });

  if (!canShare) return null;

  return (
    <Button type="button" variant="outline" onClick={() => copyLink.mutate()} disabled={copyLink.isPending}>
      {copyLink.isPending ? <LoadingSpinner size="sm" className="text-current" /> : <Link2 aria-hidden="true" />}
      <span className="sr-only sm:not-sr-only">Copy share link</span>
    </Button>
  );
}

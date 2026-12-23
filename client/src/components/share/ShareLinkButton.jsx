import { useMutation } from "@tanstack/react-query";
import { Link2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { copyTextToClipboard } from "@/utils/shared/copyTextToClipboard";
import { showToast } from "@/utils/shared/showToast";

// Copies the link that a guest can open without a login.
// createShareLink: gets the token from the server. buildPath: the address of the shared page
export function ShareLinkButton({ canShare, createShareLink, buildPath }) {
  const copyLink = useMutation({
    mutationFn: async () => {
      const { share_token } = await createShareLink();
      await copyTextToClipboard(`${window.location.origin}${buildPath(share_token)}`);
    },
    onSuccess: () => showToast("success", "Share link copied."),
    onError: (error) => showToast("error", "Could not copy share link.", { description: error.message }),
  });

  if (!canShare) return null;

  return (
    <Button type="button" size="sm" variant="outline" onClick={() => copyLink.mutate()} disabled={copyLink.isPending}>
      <Link2 aria-hidden="true" />
      {copyLink.isPending ? "Copying..." : "Copy share link"}
    </Button>
  );
}

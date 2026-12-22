import { toExternalUrl } from "@/utils/shared/externalUrl";

/** Opens a repo or environment URL in a new tab; adds https:// when missing. */
export function DevProjectExternalLink({ href, label }) {
  if (!href?.trim()) {
    return <span className="text-muted-foreground">—</span>;
  }

  const url = toExternalUrl(href);
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="break-all text-primary hover:underline"
    >
      {label}
    </a>
  );
}

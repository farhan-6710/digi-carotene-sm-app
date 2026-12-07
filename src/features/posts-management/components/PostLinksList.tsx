import type { PostLinksListProps } from "@/features/posts-management/types/components";

/** Published post links, one per platform; "—" when none. */
export function PostLinksList({ links }: PostLinksListProps) {
  if (links.length === 0) return "—";
  return (
    <span className="inline-flex flex-col items-end gap-1">
      {links.map(({ platform, href }) => (
        <a
          key={`${platform}-${href}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="max-w-full truncate text-primary hover:underline"
        >
          {platform}
        </a>
      ))}
    </span>
  );
}

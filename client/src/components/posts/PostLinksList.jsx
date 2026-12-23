// Where the post can be seen, one link for each platform; "—" when there is none
export function PostLinksList({ links }) {
  if (links.length === 0) return "—";
  return (
    <span className="flex flex-wrap gap-x-4 gap-y-1">
      {links.map(({ platform, href }) => (
        <a key={platform} href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
          {platform}
        </a>
      ))}
    </span>
  );
}

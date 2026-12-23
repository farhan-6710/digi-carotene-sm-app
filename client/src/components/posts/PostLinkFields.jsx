import { formFieldClassName } from "@/constants/shared/formStyles";

// One field for each chosen platform, for the address of the post there
export function PostLinkFields({ socials, postLinks, onPostLinksChange, disabled = false }) {
  if (socials.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-4 @sm:grid-cols-2">
      {socials.map((platform) => {
        const key = platform.toLowerCase();
        return (
          <label key={platform} className="block text-xs font-semibold text-muted-foreground">
            Link on {platform}
            <input
              type="url"
              value={postLinks[key] ?? ""}
              onChange={(event) => onPostLinksChange({ ...postLinks, [key]: event.target.value })}
              placeholder="https://"
              className={formFieldClassName}
              disabled={disabled}
            />
          </label>
        );
      })}
    </div>
  );
}

import { File, FileText, Film, Image as ImageIcon } from "lucide-react";

/** Largest file the bucket accepts (decision D15). Keep in step with the bucket in migration 127. */
export const MAX_ATTACHMENT_BYTES = 50 * 1024 * 1024;

/** How long a signed link lasts, in seconds. Downloads start at once, so theirs is shorter. */
export const ATTACHMENT_PREVIEW_URL_SECONDS = 600;
export const ATTACHMENT_DOWNLOAD_URL_SECONDS = 60;

/** Fired after files are added or removed, so every open attachment list reloads. */
export const ATTACHMENTS_CHANGED_EVENT = "dc:task-attachments-changed";

export const ATTACHMENT_KIND_ICON = { image: ImageIcon, pdf: FileText, video: Film, file: File } as const;

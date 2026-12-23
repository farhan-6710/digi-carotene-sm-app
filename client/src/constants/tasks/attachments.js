import { File, FileText, Film, Image as ImageIcon } from "lucide-react";

// The largest file, shown under the upload button. The server checks it
export const MAX_ATTACHMENT_BYTES = 50 * 1024 * 1024;

// A link to a file works for ten minutes. After nine, the next one who opens the file gets a new link
export const ATTACHMENT_LINK_FRESH_MS = 9 * 60 * 1000;

export const ATTACHMENT_KIND_ICON = { image: ImageIcon, pdf: FileText, video: Film, file: File };

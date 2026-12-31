import { useEffect } from "react";

import { BRAND } from "@brand";

// Sets the title of the browser tab, and the description for search engines when there is one.
// siteName: stands after the title. Leaving the page brings back those of index.html. Without a title it changes nothing
export function usePageInfo(title, { description, siteName = BRAND.name } = {}) {
  useEffect(() => {
    if (!title) return;

    const descriptionTag = document.querySelector('meta[name="description"]');
    const before = { title: document.title, description: descriptionTag.content };

    document.title = [title, siteName].filter(Boolean).join(" | ");
    if (description) descriptionTag.content = description;

    return () => {
      document.title = before.title;
      descriptionTag.content = before.description;
    };
  }, [title, description, siteName]);
}

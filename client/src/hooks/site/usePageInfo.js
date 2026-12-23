import { useEffect } from "react";

import { BRAND } from "@/constants/shared/brand";

// Sets the title of the browser tab, and the description for search engines when there is one.
// Leaving the page brings back those of index.html
export function usePageInfo(title, description) {
  useEffect(() => {
    const descriptionTag = document.querySelector('meta[name="description"]');
    const before = { title: document.title, description: descriptionTag.content };

    document.title = `${title} | ${BRAND.name}`;
    if (description) descriptionTag.content = description;

    return () => {
      document.title = before.title;
      descriptionTag.content = before.description;
    };
  }, [title, description]);
}

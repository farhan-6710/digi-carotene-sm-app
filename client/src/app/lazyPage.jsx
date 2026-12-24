import { lazy, Suspense } from "react";

import { FullPageSpinner } from "@/components/shared/FullPageSpinner";

// A page for the route tables that is only downloaded when it is opened. A spinner shows meanwhile
export function lazyPage(loader, exportName) {
  const LazyPage = lazy(() =>
    loader().then((module) => {
      const component = module[exportName];
      if (!component) {
        throw new Error(`Missing export "${exportName}" in lazy route module.`);
      }
      return { default: component };
    }),
  );

  // A component of its own for every page, so the next page starts with the spinner and not with the page before it
  function PageWithSpinner() {
    return (
      <Suspense fallback={<FullPageSpinner />}>
        <LazyPage />
      </Suspense>
    );
  }

  return <PageWithSpinner />;
}

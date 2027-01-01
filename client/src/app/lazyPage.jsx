import { lazy } from "react";

// A page for the route tables that is only downloaded when it is opened. The page before it stays until then.
// When there is none yet, the Suspense around the pages shows a spinner: in AppLayout, and in router.jsx for the others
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

  // A component of its own for every address. Without it, two addresses with the same page would share what was typed
  function Page() {
    return <LazyPage />;
  }

  return <Page />;
}

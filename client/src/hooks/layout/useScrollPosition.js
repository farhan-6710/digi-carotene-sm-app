import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";

// The scroll position of the open page. A new page starts at the top, and Back or Forward returns to where it was.
// The browser does this only when the whole window scrolls. Give the result to the element that scrolls
export function useScrollPosition() {
  const { key, pathname } = useLocation();
  const navigationType = useNavigationType();
  const ref = useRef(null);
  const positions = useRef({});
  const lastPathname = useRef(null);

  useLayoutEffect(() => {
    // A filter changes the address too, but it stays the same page
    if (pathname !== lastPathname.current) {
      ref.current.scrollTop = navigationType === "POP" ? (positions.current[key] ?? 0) : 0;
      lastPathname.current = pathname;
    }
    positions.current[key] = ref.current.scrollTop;
  }, [key, pathname, navigationType]);

  const onScroll = (event) => {
    // A list that scrolls inside the page also reports here
    if (event.target === event.currentTarget) positions.current[key] = event.currentTarget.scrollTop;
  };

  return { ref, onScroll };
}

// The content of a page. The space between its parts is the same on every page
export function PageContent({ children }) {
  return <div className="w-full min-w-0 space-y-section">{children}</div>;
}

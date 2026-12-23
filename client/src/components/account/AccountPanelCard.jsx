// A card with a title on the account page
export function AccountPanelCard({ title, children }) {
  return (
    <div className="raised-card">
      <div className="border-b border-border px-6 py-5">
        <div className="text-sm font-semibold">{title}</div>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

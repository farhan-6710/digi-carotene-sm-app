// A section of the public website with the width and spacing they all share
export function PublicSection({
  id,
  className,
  children,
}) {
  return (
    <section id={id} className={className}>
      <div className="mx-auto max-w-6xl px-6 lg:px-8">{children}</div>
    </section>
  );
}

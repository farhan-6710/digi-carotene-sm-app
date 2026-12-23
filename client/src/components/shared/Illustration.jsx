// The picture above an empty message. name: a file in public/illustrations, such as "no-leads".
// Decoration only: the text below it says the same
export function Illustration({ name }) {
  return <img src={`/illustrations/${name}.webp`} alt="" width="272" height="272" className="mx-auto size-28 sm:size-32" />;
}

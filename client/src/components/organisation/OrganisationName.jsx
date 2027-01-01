// The name of an organisation as it stands next to its logo: the first word teal, the others orange. A long name is cut off
export function OrganisationName({ name }) {
  const [firstWord, ...otherWords] = name.split(" ");

  return (
    <span title={name} className="truncate font-logo text-lg leading-tight font-bold">
      <span className="text-primary">{firstWord}</span> <span className="text-logo-orange">{otherWords.join(" ")}</span>
    </span>
  );
}

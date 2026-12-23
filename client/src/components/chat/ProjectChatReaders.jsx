import { Eye } from "lucide-react";

import { BRAND } from "@/constants/shared/brand";

// Who reads the chat of a project, under its title. For the team the client comes first, because they read every message.
// people: everybody but the reader
export function ProjectChatReaders({ people, isClient }) {
  const client = people.find((person) => person.kind === "client");
  const teamNames = people.filter((person) => person.kind === "team").map((person) => person.member_name);
  const shownNames = teamNames.slice(0, 2).join(", ");
  const moreCount = teamNames.length - 2;
  const team = moreCount > 0 ? `${shownNames} and ${moreCount} more` : shownNames;

  return (
    <>
      <Eye className="mr-1 inline size-3.5 align-[-0.15em]" aria-hidden="true" />
      {client ? (
        <>
          <strong className="font-semibold text-foreground">The client reads this: {client.member_name}</strong>
          {team ? `, with ${team}` : null}
        </>
      ) : null}
      {!client && isClient ? `Your team at ${BRAND.name} reads this${team ? `: ${team}` : ""}` : null}
      {!client && !isClient ? `The project team reads this${team ? `: ${team}` : ""}` : null}
    </>
  );
}

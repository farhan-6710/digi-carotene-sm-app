import { useState } from "react";

import { getTypedMention, insertMention } from "@/utils/tasks/commentMentions";

// The list of people that opens while an @ is typed in a text area. people: who can be chosen
export function useMentionPicker({ text, onTextChange, people, textareaRef }) {
  const [mention, setMention] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const query = mention?.query.toLowerCase();
  const options = mention ? people.filter((person) => person.member_name.toLowerCase().includes(query)) : [];

  // Look for an @ before the cursor, after typing or a click
  function lookForMention(textarea) {
    setMention(getTypedMention(textarea.value, textarea.selectionStart));
    setActiveIndex(0);
  }

  // Put the name in the text, and the cursor behind it
  function choosePerson(person) {
    const textarea = textareaRef.current;
    const next = insertMention(text, textarea.selectionStart, mention.start, person.member_name);
    onTextChange(next.text);
    setMention(null);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(next.cursor, next.cursor);
    });
  }

  // The keys of the open list. Returns true when the key was for the list
  function handleListKey(event) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") setMention(null);
    if (options.length === 0) return false;
    if (event.key === "ArrowDown") setActiveIndex((activeIndex + 1) % options.length);
    else if (event.key === "ArrowUp") setActiveIndex((activeIndex - 1 + options.length) % options.length);
    else if (event.key === "Enter" || event.key === "Tab") choosePerson(options[activeIndex]);
    else if (event.key === "Escape") setMention(null);
    else return false;
    event.preventDefault();
    return true;
  }

  return { options, activeIndex, lookForMention, choosePerson, handleListKey };
}

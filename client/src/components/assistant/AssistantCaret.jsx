// The blinking line at the end of an answer that is being typed
export function AssistantCaret() {
  return (
    <span
      aria-hidden="true"
      className="ml-0.5 inline-block h-[1.05em] w-0.5 translate-y-[0.15em] animate-caret rounded-full bg-primary"
    />
  );
}

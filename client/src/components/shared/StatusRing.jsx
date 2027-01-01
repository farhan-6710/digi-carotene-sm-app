// The ring of StatusLabel: teal as far as the work is done, then light teal or amber for the step that waits.
// When all steps are done it is a green circle with a check
export function StatusRing({ steps, done, isWaiting, needsYou }) {
  if (done >= steps) {
    return (
      <svg viewBox="0 0 14 14" fill="none" className="size-4">
        <circle cx="7" cy="7" r="7" className="fill-success" />
        <path d="M4 7.2 6.1 9.3 10 5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-card" />
      </svg>
    );
  }

  const nextStep = Math.floor(done) + 1;
  return (
    // It starts at the top. pathLength makes the whole ring as long as the number of steps
    <svg viewBox="0 0 14 14" fill="none" strokeWidth="2.5" className="size-4 -rotate-90">
      <circle cx="7" cy="7" r="5.5" className="stroke-track" />
      {isWaiting || needsYou ? (
        <circle
          cx="7"
          cy="7"
          r="5.5"
          pathLength={steps}
          strokeDasharray={`${nextStep} ${steps}`}
          className={needsYou ? "stroke-warning" : "stroke-primary/45"}
        />
      ) : null}
      <circle cx="7" cy="7" r="5.5" pathLength={steps} strokeDasharray={`${done} ${steps}`} className="stroke-primary" />
    </svg>
  );
}

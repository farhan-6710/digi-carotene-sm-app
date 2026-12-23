const SMOOTH = { duration: 0.25, ease: [0.22, 1, 0.36, 1] };

// The list of done to-dos opens and closes smoothly, so what is below it does not jump
export const OPEN_CLOSE_MOTION = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: SMOOTH,
};

// A to-do does the same, but first shows the line through its text
export const TODO_MOTION = {
  ...OPEN_CLOSE_MOTION,
  exit: { height: 0, opacity: 0, transition: { ...SMOOTH, delay: 0.25 } },
};

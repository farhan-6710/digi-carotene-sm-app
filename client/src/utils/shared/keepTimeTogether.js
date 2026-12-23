// Puts a space that never breaks before AM and PM, so a narrow screen does not show "10:00" and "AM" on two lines.
// Only for a text on the screen, never for a value that is saved or compared
export const keepTimeTogether = (text) => text.replace(/(\d:\d{2}) (?=[ap]m\b)/gi, "$1\u00a0");

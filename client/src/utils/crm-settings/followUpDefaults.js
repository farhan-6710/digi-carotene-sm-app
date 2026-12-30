// Whether a typed number differs from the saved one
export const hasChangedDefaults = (draft, settings) =>
  Object.entries(draft).some(([name, text]) => text !== String(settings[name]));

// An empty number field is null, never 0, so the server asks for a number
const toNumber = (text) => (text.trim() === "" ? null : Number(text));

// The follow-up numbers that were changed, as the server saves them
export function toFollowUpDefaults(draft) {
  return Object.fromEntries(Object.entries(draft).map(([name, text]) => [name, toNumber(text)]));
}

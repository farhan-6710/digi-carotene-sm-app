// The names of our product and of the assistant, the same as in client/brand_manifest.js. Render gives the server only its own
// folder, so it can't import that file. test/brand.test.js fails when the two differ.
// BRAND_NAME is only for growth/. Everywhere else people see the name of their own organisation (lib/organisation.js)
export const BRAND_NAME = "Digi Carotene";
export const ASSISTANT_NAME = "Pulse";

// Part of the unique id of every calendar event, so it must never change
export const SITE_HOST = "digicarotene.in";

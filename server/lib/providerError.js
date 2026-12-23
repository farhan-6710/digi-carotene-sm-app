// An error about Meta, Google, Gemini or the email service with a text for people. handleErrors and sendSteps send that text.
// `metaCode` is the number Meta gives its errors
export function providerError(message, metaCode) {
  return Object.assign(new Error(message), { status: 400, publicMessage: message, metaCode });
}

// One of our keys for Meta, Google, Gemini or the email service. Without it only that provider stops working, not the server
export function getKey(provider, name) {
  const key = process.env[name];
  if (!key) throw providerError(`${provider} is not set up on the server yet. An admin needs to set ${name}.`);
  return key;
}

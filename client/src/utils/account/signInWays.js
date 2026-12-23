// How this person can sign in, and what a password means for them: { ways, help, buttonLabel }.
// `password_set` is only known for a password chosen in the portal. After a sign-up or an invite there is an email
// login without it, so then the text fits both
export function getSignInWays(user) {
  const providers = (user?.identities ?? []).map(({ provider }) => provider);
  const hasGoogle = providers.includes("google");
  const hasPassword = user?.user_metadata?.password_set === true;

  if (hasGoogle && !hasPassword && !providers.includes("email")) {
    return {
      ways: "Google",
      help: "You do not need a password here. Set one only if you also want to sign in with your email. Your Google password stays the same.",
      buttonLabel: "Set a password",
    };
  }

  const ways = hasGoogle ? "Google, or email and password" : "Email and password";
  if (hasPassword) {
    return {
      ways,
      help: hasGoogle
        ? "A new password is only for signing in with your email. Your Google password stays the same."
        : "Change your password when somebody else may know it.",
      buttonLabel: "Change password",
    };
  }
  return {
    ways,
    help: "Did you come with an invite email and never choose a password? Set one now: the link in that email works only once.",
    buttonLabel: "Set a new password",
  };
}

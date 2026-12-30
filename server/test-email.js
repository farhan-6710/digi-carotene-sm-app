import { sendAlertEmail } from "./lib/emails/emailTeam";

// Sends one email alert to check the email service, the same way the app sends them:
// bun run test-email you@example.com
const [address] = process.argv.slice(2);
if (!address) {
  console.error("Add the address: bun run test-email you@example.com");
  process.exit(1);
}

try {
  await sendAlertEmail(address, "This is a test of the email alerts", "/team-portal/notifications", { id: "test", name: "Test organisation" });
  console.log("The email service accepted the email.");
} catch (error) {
  console.error(error.publicMessage ?? error.message);
  process.exit(1);
}

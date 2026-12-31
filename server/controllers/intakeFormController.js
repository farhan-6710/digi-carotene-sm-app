import { cleanEmail, cleanText } from "../lib/cleanText";
import { isEmail, toPhoneE164, toPhoneText } from "../lib/emailAndPhone";
import { isFilled } from "../lib/isFilled";
import { guestSupabase } from "../lib/supabase";

// The same answer for a link that is unknown or switched off, and for a paused organisation
const NO_FORM = { error: "This form is not available any more." };

// Why this can't be sent, or null when it can. The database checks the length of every text
function findProblem({ name, phone, email }) {
  if (!isFilled(name)) return "Enter your name.";
  if (!isFilled(phone) && !isFilled(email)) return "Add a phone number or an email.";
  if (isFilled(phone) && !toPhoneE164(phone)) return "Enter a valid phone number.";
  if (isFilled(email) && !isEmail(email)) return "Enter a valid email address.";
  return null;
}

// Get the organisation of a public form: { organisation }
export async function getIntakeForm(req, res) {
  const { data } = await guestSupabase.rpc("dc_intake_form", { p_token: req.params.token }).throwOnError();
  if (!data) return res.status(404).json(NO_FORM);
  res.json({ organisation: data });
}

// Send a public form, which makes a lead. The answer never says whether this person was a lead before
export async function sendIntakeForm(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { name, phone, email, company, message, topic } = req.body;
  const answers = {
    name: name.trim(),
    phone: isFilled(phone) ? toPhoneText(phone) : null,
    email: cleanEmail(email),
    company: cleanText(company),
    message: cleanText(message),
    topic: cleanText(topic), // only bots fill it in
  };
  const { data } = await guestSupabase
    .rpc("dc_intake_form", { p_token: req.params.token, p_answers: answers })
    .throwOnError();
  if (!data) return res.status(404).json(NO_FORM);
  res.status(201).json({ success: true });
}

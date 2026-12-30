import { isId } from "../lib/checkId";
import { cleanEmail, cleanText } from "../lib/cleanText";
import { isFilled } from "../lib/isFilled";
import { isEmail, toPhoneE164 } from "../lib/emailAndPhone";

// Find the leads and clients that have this phone number or email.
// It is a POST because contact details do not belong in an address
export async function findLeadDuplicates(req, res) {
  const { phone, phone_country, email, exclude_lead_id } = req.body;
  if (exclude_lead_id != null && !isId(exclude_lead_id)) return res.status(400).json({ error: "This lead is not valid." });

  const phoneE164 = isFilled(phone) ? toPhoneE164(phone, phone_country) : null;
  const validEmail = isFilled(email) && isEmail(email) ? cleanEmail(email) : null;
  if (!phoneE164 && !validEmail) return res.json([]);

  const { data } = await res.locals.supabase
    .rpc("dc_crm_find_duplicates", {
      p_phone_e164: phoneE164,
      p_email: validEmail,
      p_exclude_lead_id: exclude_lead_id ?? null,
    })
    .throwOnError();
  res.json(data);
}

// Merge another lead into this one: { survivor_id, other_id, fields }. The other lead is deleted, and its notes,
// calls and history move over. An empty field keeps what the surviving lead has.
// The database lets only those who may assign leads do this
export async function mergeLeads(req, res) {
  const { survivor_id, other_id, fields } = req.body;
  if (!isId(survivor_id) || !isId(other_id)) return res.status(400).json({ error: "Pick a lead to merge with." });

  const { name, company, phone, email, website, source, city, industry } = fields ?? {};
  await res.locals.supabase
    .rpc("dc_crm_merge_leads", {
      p_survivor_id: survivor_id,
      p_other_id: other_id,
      p_fields: {
        name: cleanText(name),
        company: cleanText(company),
        phone: cleanText(phone),
        phone_e164: isFilled(phone) ? toPhoneE164(phone) : null,
        email: cleanEmail(email),
        website: cleanText(website),
        source: cleanText(source),
        city: cleanText(city),
        industry: cleanText(industry),
      },
    })
    .throwOnError();
  res.json({ success: true });
}

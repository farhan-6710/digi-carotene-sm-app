import { cleanEmail } from "../lib/cleanText";
import { formatDay, isCalendarDate } from "../lib/dates";
import { isEmail } from "../lib/emailAndPhone";
import { getOrganisationId, getOrganisationName } from "../lib/organisation";
import { can } from "../lib/permissions";
import { buildReportEmailHtml } from "../lib/emails/reportEmailHtml";
import { sendEmail } from "../lib/emails/sendEmail";
import { getTeamMember } from "../lib/signedInUser";

const MAX_RECIPIENTS = 10;
const MAX_PDF_BYTES = 5 * 1024 * 1024;
const FILE_NAME = "growth-report.pdf";
const TOO_LARGE = "The PDF is too large to email. It can be up to 5 MB.";

// , ; < > and the like would make an address mean more than one person
const isOneAddress = (email) => isEmail(email) && !/[,;:<>()[\]"\\]/.test(email);

// Why this report can't be sent, or null when it can
function findProblem(emails, { from_date, to_date, account_count }) {
  if (emails.length === 0) return "Add at least one email.";
  const wrong = emails.find((email) => !isOneAddress(email));
  if (wrong !== undefined) return `"${wrong}" is not a valid email address.`;
  if (emails.length > MAX_RECIPIENTS) return `You can send to at most ${MAX_RECIPIENTS} emails.`;
  if (!isCalendarDate(from_date) || !isCalendarDate(to_date) || to_date < from_date) return "The period of the report is not valid.";
  if (!/^[1-9]\d{0,2}$/.test(account_count)) return "The number of accounts is not valid.";
  return null;
}

// The form as the browser sent it, or null when it is something else
const readForm = (req) =>
  new Response(req.body, { headers: { "content-type": req.headers["content-type"] ?? "" } }).formData().catch(() => null);

// Email a Growth report that the browser made. A form with: to (once for each address), from_date, to_date,
// account_count and the file pdf. Only for who may open Reports. Everyone in `to` sees the other addresses
export async function emailReport(req, res) {
  if (!can(await getTeamMember(res.locals), "reports.read")) {
    return res.status(403).json({ error: "You don't have permission to do that." });
  }
  const form = await readForm(req);
  if (!form) return res.status(400).json({ error: "The request is not valid." });

  const { from_date, to_date, account_count, pdf } = Object.fromEntries(form);
  const emails = [...new Set(form.getAll("to").map((email) => cleanEmail(email) ?? ""))];
  const problem = findProblem(emails, { from_date, to_date, account_count });
  if (problem) return res.status(400).json({ error: problem });

  // Look at the file itself. The name and type that the browser gives it say nothing
  const file = Buffer.from(pdf instanceof Blob ? await pdf.arrayBuffer() : "");
  if (file.length > MAX_PDF_BYTES) return res.status(413).json({ error: TOO_LARGE });
  if (!file.toString("latin1", 0, 5).startsWith("%PDF-")) {
    return res.status(400).json({ error: "The report is not a PDF. Generate it again." });
  }

  const period = `${formatDay(from_date)} – ${formatDay(to_date)}`;
  const { supabase } = res.locals;
  const organisationName = await getOrganisationName(supabase);
  await sendEmail({
    organisationId: await getOrganisationId(supabase),
    to: emails,
    subject: `${organisationName} Growth Report — ${period}`,
    html: buildReportEmailHtml(period, account_count, organisationName),
    attachments: [{ filename: FILE_NAME, content: file, contentType: "application/pdf" }],
  });
  res.status(201).json({ success: true });
}

// A form over its limit is not read at all. Say what the maximum is
export function sayReportTooLarge(error, _req, _res, next) {
  if (error.status === 413) error.publicMessage = TOO_LARGE;
  next(error);
}

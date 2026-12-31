import { buildCalendarFile } from "./calendarFile";
import { cleanEmail } from "../cleanText";
import { formatDay } from "../dates";
import { isPastInIndia } from "../indiaTime";
import { getOrganisationId, getOrganisationName } from "../organisation";
import { escapeHtml, sendEmail } from "./sendEmail";

const VENUE_LABELS = { client_location: "Client location", in_office: "In office", online: "Online" };

// The email about a new or a changed meeting, with its calendar file
function buildInvite(meeting, isChanged, organisation_name) {
  const { title, from_date, from_time, to_date, to_time, meeting_link } = meeting;
  const venue = VENUE_LABELS[meeting.venue];
  const link = meeting_link && escapeHtml(meeting_link);
  return {
    subject: `${isChanged ? "Meeting changed" : "Meeting"}: ${title}`,
    html: `<p>${isChanged ? "The details of this meeting changed." : "You are invited to a meeting."}</p>
<p><strong>${escapeHtml(title)}</strong></p>
<p>From: ${formatDay(from_date)}, ${from_time} (India time)<br>
To: ${formatDay(to_date)}, ${to_time} (India time)<br>
Venue: ${venue}${link ? `<br>\nMeeting link: <a href="${link}">${link}</a>` : ""}</p>`,
    attachments: [
      {
        filename: "meeting.ics",
        content: buildCalendarFile({ ...meeting, venue, organisation_name }),
        contentType: "text/calendar; charset=utf-8; method=PUBLISH",
      },
    ],
  };
}

// The addresses of these team members. Someone without an address is left out
async function getEmails(supabase, memberIds) {
  const { data } = await supabase.from("dc_team_members").select("email").in("id", memberIds).throwOnError();
  return [...new Set(data.map((member) => cleanEmail(member.email)).filter(Boolean))];
}

// Sends the invite to each address. Answers how many were sent, and the last error
async function sendInvites(organisationId, emails, invite) {
  let invites_sent = 0;
  let invite_error = null;
  // One email each, so nobody sees the others. One after another, because Resend takes only a few at once
  for (const to of emails) {
    try {
      await sendEmail({ organisationId, to, ...invite });
      invites_sent += 1;
    } catch (error) {
      invite_error = error.publicMessage;
      if (error.isNoConnection || error.isLimitReached) break;
    }
  }
  return { invites_sent, invite_error };
}

// Email a saved meeting to its attendees. isChanged: they were invited before, and now it is different.
// Never throws, because the meeting is saved already. Answers { invites_sent, invites_failed, invite_error }
export async function sendMeetingInvites(supabase, meeting, { isChanged = false } = {}) {
  if (!meeting.attendee_ids.length) return { invites_sent: 0, invites_failed: 0, invite_error: null };

  let emails = meeting.attendee_ids; // counts as failed when the addresses can't be loaded
  try {
    emails = await getEmails(supabase, meeting.attendee_ids);
    const organisationId = await getOrganisationId(supabase);
    const invite = buildInvite(meeting, isChanged, await getOrganisationName(supabase));
    const { invites_sent, invite_error } = await sendInvites(organisationId, emails, invite);
    return { invites_sent, invites_failed: emails.length - invites_sent, invite_error };
  } catch (error) {
    console.error(`The invites of a meeting failed: ${error.message}`);
    return { invites_sent: 0, invites_failed: emails.length, invite_error: "Something went wrong." };
  }
}

// Email the attendees that a meeting was deleted, unless it was done or is over. Call it inside sendInBackground
export async function emailCancelledMeeting(supabase, meeting) {
  const { title, status, from_date, from_time, to_date, to_time, attendee_ids } = meeting;
  if (status === "completed" || isPastInIndia({ date: to_date, time: to_time }) || !attendee_ids.length) return;

  const subject = `Meeting cancelled: ${title}`;
  const html = `<p>This meeting will not take place.</p>
<p><strong>${escapeHtml(title)}</strong></p>
<p>From: ${formatDay(from_date)}, ${from_time} (India time)<br>
To: ${formatDay(to_date)}, ${to_time} (India time)</p>
<p>Please remove it from your calendar.</p>`;

  const organisationId = await getOrganisationId(supabase);
  // One email each, so nobody sees the others. One after another, because Resend takes only a few at once
  for (const to of await getEmails(supabase, attendee_ids)) {
    try {
      await sendEmail({ organisationId, to, subject, html });
    } catch (error) {
      if (error.isNoConnection || error.isLimitReached) return; // it is logged already
    }
  }
}

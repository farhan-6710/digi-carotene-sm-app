# Edge cases

What can go wrong, and what the app does then. Only what you would not guess. How the login and the roles work: [SECURITY](./SECURITY.md).

## Organisations

- **Someone who has access already opens "Create organisation":** their own portal opens.
- **A double click, or two tabs create one at once:** only one is made. The second hears that they already belong to an organisation.
- **Someone adds their email while they register:** the first of the two counts. The other gets a message.
- **Two organisations have the same name:** allowed.
- **An organisation is paused:** its team and clients see "Your organisation is paused" with our contact. Its share links are not valid, and it gets no morning notifications. Nothing is lost, and opening it again brings everything back.
- **A link holds the id or task key of another organisation:** "not found". When both have a task with this key, each opens its own.
- **Two agencies connect the same account:** both can, each with its own key and numbers.
- **Two agencies book a shoot at the same time:** both can. Taken times come only from the own organisation.
- **An organisation has no logo, or it does not load:** the first letter of its name stands there, on shared pages and in the client report.
- **The daily limit of emails is reached:** alerts stop until the next day, and Notifications still shows them. Who sends an invite or a report hears it at once. A meeting is saved, and the app says how many invites failed.

## Login and portals

- **Someone signs up before they are on a list:** they see "Access pending". They can wait or create an organisation. Adding their email links the login, and "Check again" opens the portal.
- **Capitals or spaces in an email:** both sides are compared in small letters, without spaces around them.
- **An email changes, is cleared, or its team member or client is deleted:** the old login goes back to "Access pending" at once.
- **An email is already used by a team member or client, here or in another organisation:** it is not saved. The message never says where it is used. One login opens one portal.
- **An invited client has no password,** because the link in the email works once: they set one on the Account page, or use Google with the same email. That page never says that a password is set, because we do not know it.
- **An email link** signs in on any device. Google must finish in the browser where it started. For a link that has expired, the sign-in page shows our own text, never one from the address.
- **The profile does not load:** "Could not load your account" with "Try again", never "Access pending".
- **The portal of a person changes while it is open:** the database uses the new access at once. The screen follows when they return to the tab.
- **Someone signs out:** the login ends on every device. An open screen elsewhere works for at most an hour.

## Roles

- **A role changes while someone is signed in:** the app loads everything again at once and closes a page that the role no longer opens. What they typed in a form is kept until they leave it.
- **The last admin of an organisation** can't be deleted or get another role, also when two admins do it to each other at the same moment.
- **A team member with work is deleted:** the app asks a second time and names who still has work. Then the work goes to another admin, or to another member when there is none.
- **A manager hands a project over:** the team is saved before the project, because afterwards they may no longer change or read it.

## Every area

- **Data does not load:** an error with "Try again", and "—" for a number. "0" or "nothing here" would look like a fact.
- **A record is gone, or not for this person:** both are "not found", so nobody learns that it exists.
- **A save or delete changed no row:** the database does not call that an error, so the server answers "not found".
- **A list has more than 1,000 rows:** the database returns 1,000 at most without saying so, so long lists are read in parts (`getAllRows`).
- **Just after midnight:** "today" and "too late" are decided in India time, on the server too.
- **Text in a picker, but nothing picked:** typing only searches. The saved value stays.
- **Unsaved changes:** a question comes before a sheet, a page or the tab closes.
- **A list is put in order while someone else adds or deletes a row:** nothing is saved, the old order comes back, and the message asks to reload the page.
- **A new order can't be saved:** the row goes back to its old place, with a message.
- **A list is searched or filtered:** its rows can't be moved, because the place between hidden rows is not clear.
- **Escape while a row is moved** puts the row back. It does not close the task behind it.
- **A link holds code instead of a web address:** the server refuses it.

## Projects and posts

- **A project is closed:** its whole team ends with it, and opening it again does not bring them back. Someone who returns gets their old row again.
- **A project is behind** only when fewer posts are done than the days that are over ask for. Extra posts of one type do not make up for another.
- **Two people review one request at once:** the first counts. The second hears that it is no longer waiting, and their post is removed again. The saved values are checked again before the post is made.
- **Several posts become "Posted":** those that were posted already keep their date.
- **One of several new posts fails:** the saved ones leave the page, so a second try does not add them twice.
- **A planned day passes without a post:** the client sees the post under All, without "late".
- **A post has no time:** it is late from the next day.

## Production plans and shoots

- **"Shoot completed"** needs all three approvals. Taking one back later leaves it on.
- **The person who completes the shoot may not add posts:** it is only marked as shot. Someone who may uses "Add to calendar", which also comes back when the post is deleted.
- **Content is copied:** without its approvals, shoot notes and "completed".
- **Content goes to Posts** only into a project of the same client, and only once.
- **Two clients of one agency book the same time:** the database accepts one. The other gets a message, and the free times load again. Taken times come without names.
- **A shoot is over, but nobody closed it:** it stays under To complete.
- **A client asks for a change:** the plan has no place for the reason yet. The client reads "You asked for a change" and the team "Rejected by client": the saved value is `rejected` for both.

## Tasks

- **Two people edit one task:** the form sends the `version` it opened. When that is old, nothing is saved, and the person hears why.
- **A task is completed with open blockers or subtasks:** the app names them and offers only what this person may do.
- **The people of a new task can't be saved:** the task is removed again, so a second try does not make two.
- **An overdue task gets a new date:** it needs a reason, which stays in the activity.
- **Some tasks of a bulk change fail:** the answer says it for each task, and "Undo" puts back only those that changed.
- **The chosen dates hide late tasks:** a notice counts them and shows all dates.
- **A task in review is late:** it stands with the reviewer, because the others can do nothing.
- **A comment with replies is deleted:** a marker without the text stays. Two names that start the same: the longest full name is mentioned.

## Notifications

- **Someone is mentioned in a reply to their own comment:** one notification. A mention that is removed and added again tells nobody twice.
- **An import brings hundreds of leads:** leads from one person within 10 minutes are one row with a number.
- **A task waits for several others:** only the last one that is finished sends "not blocked any more".
- **A client approves a plan content by content:** only the last approval sends one.
- **A task gets today as its date after 9 in the morning:** nothing is sent. A new assignee is told at once.
- **A notification can't be saved:** the change itself is saved.
- **An email alert can't be sent:** the change is saved, and Notifications shows it, except the answer to a post request and a deleted meeting. Nobody is asked to try again.
- **Many tasks or leads change at once:** one email per person, not one for each.
- **A client is mentioned:** clients have no Notifications page. They find the comment in the task.

## CRM

- **A lead or call is saved, but its follow-up or note is not:** it stays, and the form says what is missing. "Failed" would make people add it twice.
- **The connection is lost during an import:** it stops and never sends a group again. The summary and the file of failed rows name the rows to check. One wrong row does not stop the others.
- **The settings do not load:** the form is not shown, because saving would write the defaults over the real ones.
- **A stage or list value is no longer used:** it is switched off, never deleted. Leads that have it keep it.
- **A meeting is done:** only its result can be changed, so nobody is invited to something that is over.
- **Converting a lead** happens completely or not at all. When only the invite fails, the client stays and the app says so.
- **Monthly and one-time deals** are never added up.
- **Enter in the search of a merge** does nothing, because a merge deletes a lead.

## Social media, Ads and Pulse

When the numbers don't load: [CONNECT_META_AND_GOOGLE](./CONNECT_META_AND_GOOGLE.md#when-it-fails).

- **A new benchmark can't be saved:** it is first saved as waiting, so the active one stays. When two people approve at once, only one becomes active.
- **A period has just begun:** it is compared with as many days as it has numbers for.
- **A click rate target** is typed in percent and saved as a part of 1. Older saved values of 1 and more are read as percent.
- **One account of a report fails:** download and email stay off until it loads or is left out.
- **An answer of Pulse is cut off or stopped:** only an answer with its last line counts. The chat can go on.
- **Another person signs in on the same browser:** a chat belongs to one login and is never shown to another.

## Emails and share links

- **An invite for a meeting fails:** the meeting stays, the others still go out, and the app says how many failed.
- **An attendee has no email, or two share one:** the first is skipped, and one address gets one email.
- **Two people create a share link at the same moment:** both get the same one.
- **A guest has an old login in the browser:** shared pages send no login, so it blocks nothing.

# Edge cases

What can go wrong, and how the app deals with it. One bullet per case: the problem, then the solution. How login and roles work: [SECURITY](./SECURITY.md).

## Portal management

- **Someone signs up before they are on a list.** Problem: they have a login, but no portal to open. Solution: they see "Access pending". Adding their email on the Team or Clients page links the login, and "Refresh access" then opens the portal.
- **The email is typed with capitals or spaces.** Problem: the login and the list would not match. Solution: both are compared in small letters, without spaces around them.
- **The email of a team member or client changes.** Problem: two logins could belong to one person. Solution: the login with the old email loses access as soon as the new one is saved. A login with the new email is linked at once, or when it is made.
- **The portal email of a client is cleared.** Problem: a login would stay linked to a client without an email. Solution: it loses access and shows "Access pending".
- **An email is already in the other list.** Problem: one login can't open both portals. Solution: it is not saved, and the message names the list that has it. This also holds for a new client from a lead.
- **A client becomes inactive.** Problem: they still have a login. Solution: they see "Access pending" and the database gives them no client data. The team still sees everything. Making the client active gives the access back.
- **A team member or client is deleted.** Problem: their login still exists. Solution: the login stays, but goes back to "Access pending".
- **An invite can't be sent.** Problem: the client is inactive or has no email. Solution: the page hides "Invite to portal", and the server refuses it with the reason.
- **The invite fails while a lead is converted.** Problem: the client is already saved. Solution: the client stays, and the app says that only the invite failed. Send it again from the client page.
- **An invited client has no password.** Problem: the link in the email works once. Solution: they set a password on the Account page, or use Google with the same email.
- **We do not know if an email login has a password.** Problem: after an invite there may be none. Solution: the Account page never says that one is set, and offers to set one.
- **Someone uses only Google.** Problem: they think they need a password. Solution: the Account page says that they do not, and that their Google password stays the same.
- **An email link has expired or was already used.** Problem: the link signs nobody in. Solution: the sign-in page says so, and to sign in or ask for a new one.
- **An email link is opened on another device.** Problem: that browser did not start the sign-up. Solution: sign-up, invite and reset links sign in on any device. Google must finish in the browser where it started.
- **Someone uses Google and a password with the same email.** Problem: the two could open different things. Solution: the email decides the access, not the way of signing in.
- **Someone opens a page of the other portal.** Problem: a link or a typed address is not for them. Solution: the app opens the start page of their own portal.
- **The profile does not load.** Problem: nobody knows yet what the person may open. Solution: "Could not load your account" with "Try again", never "Access pending".
- **Access changes while the portal is open.** Problem: the screen still shows the old portal. Solution: the database uses the new access at once. The screen follows when the person returns to the tab or reloads.
- **Someone signs out on another device.** Problem: this device still has a login. Solution: signing out ends the login everywhere. An open screen works until its access token ends, at most an hour, and then asks to sign in.

## Roles (RBAC)

- **The only admin is deleted or gets another role.** Problem: nobody could manage the team any more. Solution: the server refuses it until someone else is an admin.
- **Someone who is not an admin deletes a team member.** Problem: a delete first ends seats and hands over work. Solution: the server checks for an admin before it changes anything.
- **A team member who still has work is deleted.** Problem: projects, plans, leads and tasks would lose their owner. Solution: the app asks a second time, then hands the work to another admin, or to another member when there is none.
- **A role changes while the person is signed in.** Problem: the screen still shows the old buttons. Solution: the server and the database read the role again for each request. The menus follow when the person returns to the tab or reloads.
- **Someone calls the server without using the app.** Problem: hidden buttons stop nobody there. Solution: the database checks every read and change with the person's own login.
- **Someone may change only a part of a project or plan.** Problem: row rules allow or refuse a whole row. Solution: database triggers limit the columns. An SM executive changes the social links, not the rest of the project.
- **An editor or SM executive opens a production plan.** Problem: they work on the content, but don't manage the plan. Solution: they see their assigned plans and edit the content. The buttons to add, edit or delete a plan are not there.
- **Someone gives an approval that belongs to another person.** Problem: plan content has three approvals. Solution: a client changes only the client approval, and the shoot incharge only their own. Admins and managers may change all.
- **An SM executive adds a post for a past day.** Problem: it would change what was already reported. Solution: it becomes an approval request, except for a post that comes from a production plan.
- **A client cancels a shoot too late.** Problem: the team is already there. Solution: a client can cancel only before the shoot starts, and can't mark it as completed.
- **Someone in sales opens the team portal, or someone else opens the CRM.** Problem: their work is in different places. Solution: sales starts on Follow-ups. A role that may not read the CRM goes to the Dashboard.
- **Someone leaves a form with unsaved changes,** with a link, the search, "Back" or by closing the tab. Problem: what they typed is lost. Solution: a question comes first, on "Add posts" and in every `FormSheet`.

## Every area

- **Someone types in a picker but picks nothing.** Problem: the saved value would be lost without a word. Solution: typing only searches. The value stays until another one is picked or the field is emptied.
- **A list has more than 1,000 rows.** Problem: the database returns at most 1,000 at a time and doesn't say so. Solution: long lists are read page by page until all rows are there (`getAllRows`).
- **Data does not load.** Problem: "0" or "nothing here" would look like a fact. Solution: an error with "Try again", and a number shows "—".
- **A record is gone, or belongs to someone else.** Problem: a different answer for each would tell that it exists. Solution: both are "not found".
- **A save or delete changed no row.** Problem: the database does not call that an error. Solution: the server checks it and answers "not found" instead of a success.
- **The database, Meta or Google fails.** Problem: the raw text means nothing to people and can hold details. Solution: the server logs it, and the screen shows a clear message.
- **It is just after midnight.** Problem: the server's clock is not in India. Solution: the server works out "today" and "too late" in India time.

## Clients and team

- **A client that other records still need is deleted.** Problem: those records would lose their client. Solution: the database refuses it, and the message says to remove them first.
- **The login can't be linked while a person is saved.** Problem: the save itself worked. Solution: the save stands, and the server logs the failed link.
- **An empty number or date.** Problem: it would be saved as 0 or a wrong date. Solution: it is saved as empty.
- **Several team members are deleted and some still have work.** Problem: their work would lose its owner. Solution: the others are deleted, and a second question names those who still have work.
- **A renewal date has passed.** Problem: nobody notices. Solution: it shows in red how many days late, except for inactive or churned clients.

## Projects

- **A project is closed.** Problem: people would stay on work that ended. Solution: the whole team ends with it, and their history stays.
- **Someone returns to a project.** Problem: a second row would count them twice. Solution: their old row becomes active again.
- **A manager hands the project to someone else.** Problem: after that they may not change or read it any more. Solution: the team is saved before the project, and the answer does not need to read it again.
- **A project with posts is deleted.** Problem: the posts would lose their project. Solution: the delete is refused with the reason.
- **A link holds code instead of a web address.** Problem: a click would run it. Solution: the server refuses it.
- **A project is behind early in the month.** Problem: every project would look late on day one. Solution: it is behind only when fewer posts are done than the days that are over ask for, counted from its start. Extra posts of one type do not make up for another.

## Posts and approvals

- **Two people review the same request at once.** Problem: the post would exist twice. Solution: only the first review counts. The second person hears that it is no longer pending, and their post is removed again.
- **A request is approved much later.** Problem: its saved values may no longer be valid. Solution: they are checked again before the post is made.
- **A posted post gets another status.** Problem: the posted date would be wrong. Solution: "posted" saves the date and time of that moment, and every other status clears them.
- **Several posts get the status "Posted".** Problem: posts that were posted already would lose their real date. Solution: only posts with another status change, and the message says how many.
- **One of several new posts fails.** Problem: trying again would add the others twice. Solution: posts are saved one by one, and the saved ones leave the page.
- **A planned day passes without a post.** Problem: the client looks for it. Solution: in their portal it stands under All, without "late".

## Production plans and shoots

- **A shoot is marked as completed too early.** Problem: the content is not approved yet. Solution: it needs all three approvals.
- **Content is moved to Posts twice.** Problem: there would be two posts. Solution: only content that is not moved yet can be moved. When the last step fails, the new post is removed again.
- **Content goes to a project of another client.** Problem: that client would see it. Solution: the project must be of the same client.
- **Content is copied.** Problem: the copy would look approved. Solution: it keeps the details, but not the approvals, shoot notes, "completed" or "moved".
- **Two clients book the same time.** Problem: both saw it as free. Solution: the database accepts one. The other gets a message, and the free times load again.
- **A shoot is over, but nobody closed it.** Problem: it would disappear among the old ones. Solution: it stays under To complete until an admin or manager completes or cancels it.
- **Two shoots follow each other.** Problem: the team has to travel. Solution: 30 minutes between shoots stay free.
- **A client looks at the calendar.** Problem: it could show who else booked. Solution: taken times come without names.
- **A booking names another client.** Problem: someone could book for others. Solution: the server takes the client from the login.
- **A client asks for a change.** Problem: the plan has no place for the reason. Solution: open. They can only ask for a change, and the team has to ask what it is ([to do](./TASKS.md#1-production-plans-change)).
- **A content waits only for the team.** Problem: it looks forgotten to the client. Solution: it says "We are checking it" and counts under "With our team".
- **The client and the team read different words.** Problem: "You asked for a change" and "Rejected by client" are one status. Solution: accepted. The saved value is `rejected` for both.

## Tasks

- **Two people edit the same task.** Problem: the last save would erase the first. Solution: the form sends the version it opened. When that is old, nothing is saved and the person hears why.
- **A task is completed while others still block it.** Problem: open blockers or subtasks would be forgotten. Solution: the app names them and offers only what the role may do.
- **The people of a new task can't be saved.** Problem: trying again would make a second task. Solution: the new task is removed again.
- **An overdue task gets a new date.** Problem: the delay would disappear. Solution: it needs a reason, which stays in the activity.
- **Some tasks of a bulk change fail.** Problem: one message can't be right for all. Solution: the answer says it for each task, and "Undo" puts back only those that changed.
- **Chosen dates hide late tasks.** Problem: they would be forgotten. Solution: a notice counts them and shows all dates.
- **A task has several people.** Problem: grouped by person, only the first seemed busy. Solution: it stands under each of them.
- **A comment with replies is deleted.** Problem: the replies would lose their place. Solution: a marker without the text stays until no reply is left.
- **The live connection is lost.** Problem: changes would be missed. Solution: tasks and notifications load once when it is back. Without it, the app works as usual.
- **A live update reaches someone who may not see the task.** Problem: it could show its content. Solution: the message has no content. Each browser loads only what it may see.
- **A form is opened while a comment is half written.** Problem: the text would be lost. Solution: it is kept for that person and task until the page is loaded again.

## Comments, Dashboard and to-dos

- **Someone writes a comment as another person.** Problem: the browser could name any author. Solution: the author comes from the login.
- **Two names start the same.** Problem: a mention could reach the wrong person. Solution: the longest full name wins.
- **One part of the Dashboard does not load.** Problem: "nothing waits for you" would be wrong. Solution: the card names the missing part, with "Try again".
- **Over a hundred posts are late.** Problem: a long list on the Dashboard hides the rest. Solution: more than three things of one kind are one row, and its button opens the list of exactly those.
- **A task in review is past its due date.** Problem: the person who made it can do nothing. Solution: it stands with the reviewer.
- **A post has no time.** Problem: it is not clear when it is late. Solution: it is late from the next day.
- **Someone opens the to-do of another person.** Problem: to-dos are private. Solution: only the owner can read, change or delete them.

## Notifications

- **Someone is mentioned in a reply to their own comment.** Problem: two notifications for one comment. Solution: only the mention counts.
- **A mention is removed and added again.** Problem: the person would hear twice. Solution: one row for each comment and person.
- **Someone may not open the task, plan or lead.** Problem: the notification would show its name. Solution: the database hides the row until they may.
- **An import brings hundreds of leads.** Problem: hundreds of rows, and the import comes in several parts. Solution: leads from one person within 10 minutes are one row with a number.
- **A task waits for several others.** Problem: "not blocked any more" would come too early. Solution: only the last one that is finished sends it.
- **A bulk change gives a task to someone who has it already.** Problem: they would hear about nothing new. Solution: who stays on the task is not taken off first.
- **A client approves a whole plan, one content after another.** Problem: one notification for each. Solution: only the last approval that the plan waited for sends one.
- **Every admin is put on every plan.** Problem: each save would tell them. Solution: a place on the team tells everyone but admins. An admin who is the manager or shoot incharge is told.
- **A task gets today as its date after 9 in the morning.** Problem: "due today" was already sent. Solution: accepted. A new assignee is told at once, and the Dashboard shows what is due.
- **A notification can't be saved.** Problem: the comment or task would fail with it. Solution: the change is saved, and only the notification is missing.
- **A client is mentioned.** Problem: clients have no Notifications page. Solution: accepted. They find the comment in the task.

## CRM

- **A lead is saved, but its follow-up or first note is not.** Problem: "failed" would make people add the lead again. Solution: the lead stays, and the form says what is missing.
- **A call is saved, but its next follow-up is not.** Problem: "failed" would make people log the call twice. Solution: the call stays, and the app asks to set the follow-up again.
- **Enter in the search of a merge.** Problem: it would merge, and a merge deletes a lead. Solution: there, Enter does nothing.
- **The same phone number is written in different ways.** Problem: duplicates would not be found. Solution: numbers are compared in their international form.
- **Two leads are the same person.** Problem: notes and calls are split. Solution: a merge moves everything into one lead.
- **The connection is lost during an import.** Problem: sending the rows again could add them twice. Solution: the import stops and never sends a group again. The summary and the file of failed rows name the rows to check.
- **One row of an import is wrong.** Problem: it would stop its whole group. Solution: the others are saved, and the bad row comes back with the reason.
- **A stage or list value is no longer used.** Problem: old leads and reports still hold it. Solution: it is switched off, never deleted.
- **The settings do not load.** Problem: saving the form would write the defaults over the real ones. Solution: the form is not shown.
- **A card on the board can't be moved.** Problem: it already shows in the new column. Solution: it goes back.
- **A meeting is done, but its details were wrong.** Problem: a change would invite people to something that is over. Solution: a done meeting can't be changed, only its result.
- **A picklist value is switched off.** Problem: leads that have it would lose it. Solution: it stays on them, and nobody can pick it any more.
- **CRM settings load again while someone edits them.** Problem: what they typed would be lost. Solution: unsaved changes stay until they are saved or undone.
- **A lead is deleted by mistake.** Problem: its history would be lost. Solution: it goes to "Deleted", where an admin can restore it.
- **Converting a lead stops halfway.** Problem: there would be a client without its project. Solution: one database function does all of it or nothing.
- **Monthly and one-time deals are added up.** Problem: the total means nothing. Solution: they stay two numbers.

## Social media and Ads

- **Someone asks for the account of another client.** Problem: our Meta and Google keys can read every account. Solution: the server first checks the account with the person's own login, and takes its id from our own data.
- **An update of the numbers fails halfway.** Problem: old and new numbers would mix. Solution: everything is loaded before anything is saved. New rows are saved before old ones are removed.
- **Two people update one account at once.** Problem: they would write over each other. Solution: the second is refused until the first is done.
- **Meta refuses numbers.** Problem: they would be saved as 0. Solution: an error that affects the whole account stops the update. Only a number that Meta does not have for one post counts as 0.
- **Meta or Google sends an error with our key in it.** Problem: the key could reach the screen. Solution: tokens are removed, and the message says only what to do.
- **The numbers fail to load for a new account.** Problem: connecting again would say that it exists. Solution: the account stays, and Connected accounts offers "Load numbers" for it.
- **An account is already connected.** Problem: its numbers would count twice. Solution: it is refused, with the name it has.
- **A new benchmark can't be saved.** Problem: the campaign would have none. Solution: it is first saved as waiting, so the active one stays until the new one is ready.
- **Two people approve a benchmark at once.** Problem: two would be active. Solution: only one becomes active, and the other person hears why.
- **There are too few days for a benchmark.** Problem: the target would be chance. Solution: the app says that there is not enough data.
- **There are no views or no spend.** Problem: a rate can't be divided by 0. Solution: it shows 0 or a dash.
- **One account of a report fails.** Problem: the report would miss it without a word. Solution: that account shows the error. Download and email stay off until it loads or is left out.
- **A period has just begun.** Problem: ten days would be compared with a whole month. Solution: it is compared with as many days as it has numbers for, and never with days that were not loaded.
- **Instagram has no follower numbers for older days.** Problem: they would show as 0. Solution: a dash, because Instagram gives only the last 30 days.
- **A click rate target is below 1%.** Problem: 0.9 was read as 90%. Solution: it is typed in percent and saved as a part of 1. Older saved percentages of 1 and more still read right.

## Pulse

- **Someone asks about another client.** Problem: the assistant could look up anything. Solution: its tools use the person's own login, so it finds only what they may see.
- **An answer is cut off.** Problem: half an answer looks finished. Solution: only an answer with its last line counts. Otherwise there is an error, and the chat can go on.
- **The free quota of the day is used up.** Problem: a general error helps nobody. Solution: it has its own message.
- **Someone closes the page during an answer.** Problem: the server would go on asking. Solution: it stops.
- **Another person signs in on the same browser.** Problem: they could read the old chat. Solution: a chat belongs to one login and is never shown to another.
- **An answer is stopped.** Problem: half an answer looks finished. Solution: it is marked as stopped, with "Ask again".

## Emails

- **A meeting is saved, but an invite fails.** Problem: saving again would make a second meeting. Solution: the meeting stays, the other invites still go out, and the app says how many failed and why.
- **An attendee has no email, or two share one.** Problem: the send would fail or arrive twice. Solution: the first is skipped, and one address gets one email.
- **Typed text holds HTML or a line break.** Problem: it could change the email. Solution: it is made harmless first.
- **Someone sends very many emails.** Problem: the email service has a daily limit. Solution: 20 per person in 15 minutes.
- **A report is too large or not a PDF.** Problem: the email would fail without a clear reason. Solution: the server checks the file and says that 5 MB is the maximum.

## Share links

- **Two people create the link at the same moment.** Problem: one of the two links would stop working. Solution: the first one is kept, and both get it.
- **A guest opens a link.** Problem: the answer could hold internal fields. Solution: the server sends only the fields that the page shows.
- **A guest has an old login in the browser.** Problem: it would block the page. Solution: shared pages send no login.
- **Someone tries many links.** Problem: they could guess one. Solution: 300 opened links per address in 15 minutes.

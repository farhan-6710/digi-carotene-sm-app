# Test accounts

One login for each role, to see the app as that person does. What each role may do: [SECURITY.md](./SECURITY.md#team-roles).

**Emails and passwords are never written here.** This repo is public and these logins open the live app. They stand in `test-accounts.private.md` in the project root, which git ignores. A new developer gets that file from the owner.

| Role | Name | Opens | Look at |
|------|------|-------|---------|
| Admin | Claude Test Admin | `/team-portal` | everything, also Team, Settings and the audit log |
| Manager | Claude Test Manager | `/team-portal` | own clients, projects and plans, approvals |
| SM Executive | Claude Test SM Executive | `/team-portal` | posts of assigned projects, and what is hidden |
| Editor/Designer | Claude Test Editor | `/team-portal` | content of assigned plans, and what is hidden |
| Sales Manager | Claude Test Sales Manager | `/team-portal/follow-ups` | the sales pages only |
| Sales Executive | Claude Test Sales Executive | `/team-portal/follow-ups` | the sales pages only |
| Client | Claude Test Client | `/client-portal` | only the client's own posts, plans, projects and results |
| No access yet | Claude Test No Access | `/user-portal` | "Access pending" |

## Sign in with one click

In development the sign-in page has a button "Test accounts", which lists them all. Add this to `server/.env`, with the emails and passwords from `test-accounts.private.md`, and restart the server:

```bash
APP_ENV=development
TEST_ACCOUNTS='
Admin | email | password
Manager | email | password
'
```

One account on each line, between single quotes. Only these two lines switch it on, so never add them on Render ([why](./SECURITY.md#the-server)).

## Rules

- The app on your computer uses the live database too. Change and delete only what you made for the test, and never write to a real client or lead.
- Name the person or client so that everyone sees it is a test, "Claude Test" and the role.
- Never put an email or password of these logins in a commit, an issue or a screenshot.

## Make one

1. In Supabase → Authentication → Users, choose "Add user", then "Create new user", with "Auto Confirm User" on. No confirmation email is sent, so use an address on a domain the company controls: whoever gets its mail can reset the password. Choose a strong password, a different one for each login.
2. Write the login in `test-accounts.private.md`.
3. As an admin, add a team member on the Team page with the role, or a client with the portal email on the Clients page. Saving links the login by its email. "No access yet" gets no record.
4. Sign in once and see that the right portal opens.

Make the login first, then the record: otherwise a role waits for an email that anyone could try to sign up with.

When a password got out, change it on the Account page, or delete the team member.

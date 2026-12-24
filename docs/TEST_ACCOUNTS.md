# Test accounts

One login for each role, to see the app as that person does. What each role may do: [SECURITY.md](./SECURITY.md#team-roles).

**Passwords are never written here.** This repo is public and these logins open the live app. The passwords stand in `client/src/components/auth/testAccounts.private.js`, which git ignores. A new developer gets that file from the owner.

| Role | Email |
|------|-------|
| Admin | `claudetestaccount.admin@digicarotene.com` |
| Manager | `claudetestaccount.manager@digicarotene.com` |
| SM Executive | `claudetestaccount.smexecutive@digicarotene.com` |
| Editor/Designer | `claudetestaccount.editor@digicarotene.com` |
| Sales Manager | `claudetestaccount.salesmanager@digicarotene.com` |
| Sales Executive | `claudetestaccount.salesexecutive@digicarotene.com` |
| Client | `claudetestaccount.client@digicarotene.com` |
| No access yet (login deleted, make it again to use it) | `claudetestaccount.noaccess@digicarotene.com` |

What each one is for:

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

The Team page leaves out everyone whose email starts with `claudetestaccount`. They still count in the dashboard numbers and can be chosen in forms.

## Sign in with one click

With `VITE_APP_ENV=development` in `client/.env`, the sign-in page has a button "Test accounts" (`TestAccountsDialog.jsx`). It is only for the check after the database switch and will be removed. Never set the key on Vercel.

## Rules

- The app on your computer uses the live database too. Change and delete only what you made for the test, and never write to a real client or lead.
- Name the person or client so that everyone sees it is a test, "Claude Test" and the role.
- Never put a password of these logins in a commit, an issue or a screenshot.

## Make one

1. In Supabase → Authentication → Users, choose "Add user", then "Create new user", with "Auto Confirm User" on. No confirmation email is sent, so use an address on a domain the company controls: whoever gets its mail can reset the password. Choose a strong password, a different one for each login.
2. Write the email in the table above, and the email and password in `testAccounts.private.js`.
3. As an admin, add a team member on the Team page with the role, or a client with the portal email on the Clients page. Saving links the login by its email. "No access yet" gets no record.
4. Sign in once and see that the right portal opens.

Make the login first, then the record: otherwise a role waits for an email that anyone could try to sign up with.

When a password got out, change it on the Account page, or delete the team member.

# Test accounts

One login for each role, to see the app as that person does. What each role may do: [SECURITY.md](./SECURITY.md#team-roles).

**Emails and passwords are never written here.** This repo is public and these logins open the live app. They stand in `test-accounts.private.md` in the project root, which git ignores. A new developer gets that file from the owner.

| Role | Opens | Look at |
|------|-------|---------|
| Admin | `/team-portal` | everything, also Team, Settings and the audit log |
| Manager | `/team-portal` | own clients, projects and plans, approvals |
| SM Executive | `/team-portal` | posts of assigned projects, and what is hidden |
| Editor/Designer | `/team-portal` | content of assigned plans, and what is hidden |
| Sales Manager | `/team-portal/follow-ups` | the sales pages only |
| Sales Executive | `/team-portal/follow-ups` | the sales pages only |
| Client | `/client-portal` | only the client's own posts, plans, projects and results |
| No access yet | `/user-portal` | "Access pending" |

## Rules

- The app on your computer uses the live database too. Change and delete only what you made for the test, and never write to a real client or lead.
- Name the person or client so that everyone sees it is a test, such as "Test Manager".
- Never put an email or password of these logins in a commit, an issue or a screenshot.

## Make one

1. As an admin, add a team member on the Team page with the role, or a client with a portal email. Use an address whose inbox you can open.
2. Sign up at `/auth` with that email and confirm it.
3. Write the login in `test-accounts.private.md`.

When a password got out, change it on the Account page, or delete the team member.

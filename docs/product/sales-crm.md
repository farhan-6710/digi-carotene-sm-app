# Sales CRM

Lead pipeline for the sales team, under `/team-portal/crm`. Spec: `docs/product/specs/Digi Carotene Sales CRM - Developer Spec v1.pdf` (R1a + R1b; R2 out of scope). Code: `src/features/crm`, `src/services/crm`.

## Screens

One workspace: `CrmLayout` keeps the header and tabs mounted; each tab renders through `CrmSection` and puts its actions in the header. The lead page sits outside it with a back link.

| Tab | Route | What it shows |
|-----|-------|---------------|
| Today | `/crm/today` | Work queue (overdue, meetings, due today, new not contacted) + sticky rail (at a glance, going cold). Scope: My leads / Everyone / one person (managers; defaults to the fallback owner). Pick another day. Recent activity view |
| Leads | `/crm/leads` | Status strip (All / Active / Won / Lost & junk, also the status filter) + open pipeline value; filters, saved views, columns, sort; bulk actions; Deleted view with restore; Export, Add lead |
| Board | `/crm/board` | Drag by stage (per-card stage picker on mobile); open and weighted pipeline value |
| Meetings | `/crm/meetings` | Upcoming / past meetings from leads, Only mine |
| Overview | `/crm/overview` | Needs-attention banner, KPI strip, funnel, lost reasons, sources, reps, activity trend |
| Settings | `/crm/settings` | Pipeline stages and win %, picklists, assignment rules + fallback owner, follow-up defaults, alerts, import |
| Lead | `/crm/leads/:id` | Header with key facts (stage, win chance, value, owner, follow-up) and contact actions; log activity; day-grouped timeline; Up next + details rail |

Old URLs redirect: `/crm/my-day`, `/crm/won`, `/crm/contact`, `/settings?tab=crm`, `/analytics?tab=sales`.

## Decisions

| ID | Decision |
|----|----------|
| D1 | All 11 spec stages; Meeting is a stage. Stage keys are fixed (DB check constraint); admins rename, reorder, hide and set win % |
| D2 | Fallback owner = `crm_settings.fallback_owner_id`, else the oldest admin. Also the default person on Today for managers |
| D3 | Old `advertisement` source → Meta Ads, old value copied to `campaign` |
| D4 | Win chance comes from the stage's win % (defaults: New 5, Attempting 10, Nurture 15, Contacted 20, Qualified 40, Meeting 55, Proposal Sent 75, Negotiation 90, Won 100, Lost / Junk 0). `leads.lead_score` is unused |
| D5 | New sign-ups land in `/user-portal` with no access until an admin links them |
| D6 | Admins assign Sales Manager / Sales Executive in Team Management |
| D7 | A deal is a **monthly retainer** or a **one-time project** (`deal_type`); the amount lives in `expected_value_monthly`. Totals (pipeline, board, won value, sources) keep the two apart ("₹80,000/mo + ₹2,00,000 one-time"). Weighted value uses the stage win % for both. Only a retainer prefills the client retainer on Convert |

- Picklists (source, industry, service, city, lost reason) store a stable `key`, so renaming a label never breaks reports. Values are switched off, never deleted.
- Deleting a lead is a soft delete (`deleted_at`); admins restore it from Leads → Deleted.
- No automatic popups: a stage change asks only "Move to X?" (plus lost reason / value when required).
- Follow-up quick picks: Tomorrow, In 3 days, Next Monday; time defaults to 11 AM (half hours, 10 AM–7 PM IST).
- Reminders, overdue digest, meeting invite emails and the 30-day purge are off (PHP removed): [php-features.md](../engineering/php-features.md).

## Not built (YAGNI)

Inbox, booking pages, intake forms / API, qualification scorecard, temperature / starred, new stage keys.

## Owner setup

1. Team Management: set Sales Manager / Sales Executive; turn on **On leave** to skip someone in round-robin.
2. CRM → Settings: set the fallback owner, then adjust stages and picklists.
3. Admins use a company email with 2FA in Supabase.

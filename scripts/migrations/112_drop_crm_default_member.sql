-- Migration 112 — Undo the CRM "default person" column.
-- An earlier draft added crm_settings.default_member_id; that feature was dropped before
-- release (CRM → Today now defaults to crm_settings.fallback_owner_id). Run this only if
-- the draft was applied to your database. Safe to run twice.

alter table public.crm_settings drop column if exists default_member_id;

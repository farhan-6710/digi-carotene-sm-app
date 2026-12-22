/** Sales CRM tables, RPC names and slim selects. */
export const CRM_TABLES = {
  LEADS: {
    TABLE: "leads",
    SELECT:
      "id, name, company, email, phone, phone_e164, industry, stage, owner_id, next_follow_up_at, lost_reason, lost_note, service_interest, expected_value_monthly, deal_type, website, city, source, source_detail, source_url, campaign, tags, address, first_contacted_at, converted_client_id, converted_at, created_by, stage_changed_at, last_activity_at, deleted_at, created_at, updated_at, owner:team_members!owner_id ( id, member_name ), converted_client:clients!converted_client_id ( id, client_name )",
  },
  LEAD_NOTES: {
    TABLE: "lead_notes",
    SELECT:
      "id, lead_id, body, author_id, created_at, updated_at, author:team_members!author_id ( id, member_name )",
  },
  LEAD_ATTACHMENTS: {
    TABLE: "lead_attachments",
    SELECT: "id, lead_id, url, label, created_by, created_at, updated_at",
  },
  LEAD_TASKS: {
    TABLE: "lead_tasks",
    SELECT:
      "id, lead_id, title, description, priority, status, eta_date, eta_time, owner_id, created_by, reminder_minutes, outcome, completed_at, created_at, updated_at",
  },
  LEAD_MEETINGS: {
    TABLE: "lead_meetings",
    SELECT:
      "id, lead_id, title, description, status, from_date, from_time, to_date, to_time, venue, owner_id, created_by, attendee_ids, reminder_minutes, meeting_link, outcome, completed_at, created_at, updated_at",
  },
  LEAD_CALLS: {
    TABLE: "lead_calls",
    SELECT:
      "id, lead_id, title, description, status, start_date, start_time, duration_minutes, owner_id, created_by, reminder_minutes, outcome, completed_at, created_at, updated_at",
  },
  LEAD_FOLLOW_UPS: {
    TABLE: "lead_follow_ups",
    SELECT:
      "id, lead_id, follow_up_date, follow_up_time, status, note, due_at, outcome, owner_id, completed_at, created_at, updated_at",
  },
  LEAD_STAGE_HISTORY: {
    TABLE: "lead_stage_history",
    SELECT:
      "id, lead_id, from_stage, to_stage, changed_by, changed_at, note, changer:team_members!changed_by ( id, member_name )",
  },
  AUDIT_LOG: {
    TABLE: "audit_log",
    SELECT:
      "id, entity_type, entity_id, field, old_value, new_value, actor_id, created_at, actor:team_members!actor_id ( id, member_name )",
  },
  CRM_SAVED_VIEWS: {
    TABLE: "crm_saved_views",
    SELECT: "id, name, query",
  },
  CRM_RPC: {
    FIND_DUPLICATES: "crm_find_duplicates",
    BULK_UPDATE: "crm_bulk_update_leads",
    MERGE: "crm_merge_leads",
    CONVERT: "convert_lead_to_client",
  },
  /** Today rows: follow-ups / meetings with the lead they belong to. */
  CRM_MY_DAY: {
    FOLLOW_UP_SELECT:
      "id, lead_id, follow_up_date, follow_up_time, status, note, due_at, outcome, owner_id, completed_at, created_at, updated_at, lead:leads!lead_id ( id, name, phone_e164, stage, deleted_at )",
    MEETING_SELECT:
      "id, lead_id, title, description, status, from_date, from_time, to_date, to_time, venue, owner_id, created_by, attendee_ids, reminder_minutes, meeting_link, outcome, completed_at, created_at, updated_at, lead:leads!lead_id ( id, name, phone_e164, stage, deleted_at )",
    NEW_LEAD_SELECT: "id, name, phone_e164, stage, deleted_at, owner_id, created_at",
  },
};

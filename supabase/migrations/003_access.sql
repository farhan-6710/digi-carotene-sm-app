-- 3 of 4: who may see and change what.
-- Every query runs with the login of the person who asks. No policy for something means: nobody may do it.


-- dc_team_members
create policy "Team and clients read team members" on public.dc_team_members for select to authenticated
  using ((select public.dc_is_team_profile()) or (select public.dc_current_profile_client_id()) is not null);
create policy "Admins manage team members" on public.dc_team_members for all to authenticated
  using ((select public.dc_current_team_role()) = 'admin');

-- dc_clients
create policy "Portal users read own client" on public.dc_clients for select to authenticated
  using (id = (select public.dc_current_profile_client_id()));
create policy "Team read clients" on public.dc_clients for select to authenticated
  using ((select public.dc_current_team_role()) in ('admin', 'manager', 'sales_manager', 'sales_executive')
    or id in (select client_id from public.dc_sm_projects)
    or id in (select client_id from public.dc_dev_projects)
    or id in (select client_id from public.dc_other_projects)
    or id in (select client_id from public.dc_production_plans));
create policy "Managers manage clients" on public.dc_clients for all to authenticated
  using ((select public.dc_current_team_role()) in ('admin', 'manager'));

-- dc_profiles
create policy "Users read own profile" on public.dc_profiles for select to authenticated
  using (id = auth.uid());

-- dc_sm_projects
create policy "Portal users read own sm projects" on public.dc_sm_projects for select to authenticated
  using (client_id = (select public.dc_current_profile_client_id()));
create policy "Team read sm projects" on public.dc_sm_projects for select to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or manager_id = (select public.dc_current_team_member_id())
    or id in (select public.dc_my_project_ids())
    or (exists (select 1 from public.dc_tasks t where t.sm_project_id = dc_sm_projects.id)));
create policy "Team create sm projects" on public.dc_sm_projects for insert to authenticated
  with check ((select public.dc_current_team_role()) = 'admin'
    or ((select public.dc_current_team_role()) = 'manager' and manager_id = (select public.dc_current_team_member_id())));
create policy "Team update sm projects" on public.dc_sm_projects for update to authenticated
  using ((select public.dc_current_team_role()) = 'admin' or id in (select public.dc_my_project_ids()))
  with check ((select public.dc_is_team_profile()));
create policy "Team delete sm projects" on public.dc_sm_projects for delete to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or ((select public.dc_current_team_role()) = 'manager' and id in (select public.dc_my_project_ids())));

-- dc_sm_project_team_members
create policy "Read sm project team members" on public.dc_sm_project_team_members for select to authenticated
  using (project_id in (select id from public.dc_sm_projects));
create policy "Managers manage sm project team members" on public.dc_sm_project_team_members for all to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or ((select public.dc_current_team_role()) = 'manager' and project_id in (select public.dc_my_project_ids())));

-- dc_dev_projects
create policy "Portal users read own dev projects" on public.dc_dev_projects for select to authenticated
  using (client_id = (select public.dc_current_profile_client_id()));
create policy "Team read dev projects" on public.dc_dev_projects for select to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or manager_id = (select public.dc_current_team_member_id())
    or id in (select public.dc_my_project_ids())
    or (exists (select 1 from public.dc_tasks t where t.dev_project_id = dc_dev_projects.id)));
create policy "Team create dev projects" on public.dc_dev_projects for insert to authenticated
  with check ((select public.dc_current_team_role()) = 'admin'
    or ((select public.dc_current_team_role()) = 'manager' and manager_id = (select public.dc_current_team_member_id())));
create policy "Team update dev projects" on public.dc_dev_projects for update to authenticated
  using ((select public.dc_current_team_role()) = 'admin' or id in (select public.dc_my_project_ids()))
  with check ((select public.dc_is_team_profile()));
create policy "Team delete dev projects" on public.dc_dev_projects for delete to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or ((select public.dc_current_team_role()) = 'manager' and id in (select public.dc_my_project_ids())));

-- dc_dev_project_team_members
create policy "Read dev project team members" on public.dc_dev_project_team_members for select to authenticated
  using (project_id in (select id from public.dc_dev_projects));
create policy "Managers manage dev project team members" on public.dc_dev_project_team_members for all to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or ((select public.dc_current_team_role()) = 'manager' and project_id in (select public.dc_my_project_ids())));

-- dc_other_projects
create policy "Portal users read own other projects" on public.dc_other_projects for select to authenticated
  using (client_id = (select public.dc_current_profile_client_id()));
create policy "Team read other projects" on public.dc_other_projects for select to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or manager_id = (select public.dc_current_team_member_id())
    or id in (select public.dc_my_project_ids())
    or (exists (select 1 from public.dc_tasks t where t.other_project_id = dc_other_projects.id)));
create policy "Team create other projects" on public.dc_other_projects for insert to authenticated
  with check ((select public.dc_current_team_role()) = 'admin'
    or ((select public.dc_current_team_role()) = 'manager' and manager_id = (select public.dc_current_team_member_id())));
create policy "Team update other projects" on public.dc_other_projects for update to authenticated
  using ((select public.dc_current_team_role()) = 'admin' or id in (select public.dc_my_project_ids()))
  with check ((select public.dc_is_team_profile()));
create policy "Team delete other projects" on public.dc_other_projects for delete to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or ((select public.dc_current_team_role()) = 'manager' and id in (select public.dc_my_project_ids())));

-- dc_other_project_team_members
create policy "Read other project team members" on public.dc_other_project_team_members for select to authenticated
  using (project_id in (select id from public.dc_other_projects));
create policy "Managers manage other project team members" on public.dc_other_project_team_members for all to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or ((select public.dc_current_team_role()) = 'manager' and project_id in (select public.dc_my_project_ids())));

-- dc_project_messages
create policy "Read project messages" on public.dc_project_messages for select to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or sm_project_id in (select public.dc_my_project_ids())
    or (sm_project_id in (select id from public.dc_sm_projects where dc_sm_projects.client_id = (select public.dc_current_profile_client_id()))));
create policy "Portal users post project messages" on public.dc_project_messages for insert to authenticated
  with check (author_client_id = (select public.dc_current_profile_client_id())
    and author_team_member_id is null
    and (sm_project_id in (select id from public.dc_sm_projects where dc_sm_projects.client_id = (select public.dc_current_profile_client_id()))));
create policy "Team post project messages" on public.dc_project_messages for insert to authenticated
  with check (author_team_member_id = (select public.dc_current_team_member_id())
    and author_client_id is null
    and ((select public.dc_current_team_role()) = 'admin' or sm_project_id in (select public.dc_my_project_ids())));
create policy "Authors update project messages" on public.dc_project_messages for update to authenticated
  using (author_team_member_id = (select public.dc_current_team_member_id())
    or author_client_id = (select public.dc_current_profile_client_id()));
create policy "Authors and admins delete project messages" on public.dc_project_messages for delete to authenticated
  using (author_team_member_id = (select public.dc_current_team_member_id())
    or author_client_id = (select public.dc_current_profile_client_id())
    or (select public.dc_current_team_role()) = 'admin');

-- dc_production_plans
create policy "Portal users read own production plans" on public.dc_production_plans for select to authenticated
  using (client_id = (select public.dc_current_profile_client_id()));
create policy "Team read production plans" on public.dc_production_plans for select to authenticated
  using ((select public.dc_current_team_role()) = 'admin' or id in (select public.dc_my_plan_ids()));
create policy "Plan managers share production plans" on public.dc_production_plans for update to authenticated
  using (manager_id = (select public.dc_current_team_member_id()));
create policy "Admins manage production plans" on public.dc_production_plans for all to authenticated
  using ((select public.dc_current_team_role()) = 'admin');

-- dc_production_plan_team_members
create policy "Read production plan team members" on public.dc_production_plan_team_members for select to authenticated
  using (production_plan_id in (select id from public.dc_production_plans));
create policy "Admins manage production plan team members" on public.dc_production_plan_team_members for all to authenticated
  using ((select public.dc_current_team_role()) = 'admin');

-- dc_posts
create policy "Portal users read own posts" on public.dc_posts for select to authenticated
  using (project_id in (select id from public.dc_sm_projects where dc_sm_projects.client_id = (select public.dc_current_profile_client_id())));
create policy "Team read posts" on public.dc_posts for select to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or project_id in (select public.dc_my_project_ids()));
create policy "Team create posts" on public.dc_posts for insert to authenticated
  with check ((select public.dc_current_team_role()) = 'admin'
    or (project_id in (select public.dc_my_project_ids()) and ((select public.dc_current_team_role()) = 'manager' or ((select public.dc_current_team_role()) = 'sm_executive' and (((to_be_posted_date + to_be_posted_time::time) >= ((now() at time zone 'Asia/Kolkata') - interval '5 minutes')) or source_production_plan_item_id in (select id from public.dc_production_plan_items))))));
create policy "Team update posts" on public.dc_posts for update to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or ((select public.dc_current_team_role()) in ('manager', 'sm_executive') and project_id in (select public.dc_my_project_ids())));
create policy "Team delete posts" on public.dc_posts for delete to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or ((select public.dc_current_team_role()) in ('manager', 'sm_executive') and project_id in (select public.dc_my_project_ids())));

-- dc_production_plan_items
create policy "Portal users read own production plan items" on public.dc_production_plan_items for select to authenticated
  using (exists (select 1 from public.dc_production_plans p where (p.id = dc_production_plan_items.production_plan_id and p.client_id = (select public.dc_current_profile_client_id()))));
create policy "Portal users update own production plan items" on public.dc_production_plan_items for update to authenticated
  using (exists (select 1 from public.dc_production_plans p where (p.id = dc_production_plan_items.production_plan_id and p.client_id = (select public.dc_current_profile_client_id()))));
create policy "Team manage production plan items" on public.dc_production_plan_items for all to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or production_plan_id in (select public.dc_my_plan_ids()));

-- dc_post_approval_requests
create policy "Team read post approval requests" on public.dc_post_approval_requests for select to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or requested_by_team_member_id = (select public.dc_current_team_member_id())
    or (project_id in (select id from public.dc_sm_projects where dc_sm_projects.manager_id = (select public.dc_current_team_member_id()))));
create policy "Team raise post approval requests" on public.dc_post_approval_requests for insert to authenticated
  with check (requested_by_team_member_id = (select public.dc_current_team_member_id())
    and status = 'pending'
    and reviewed_by_team_member_id is null
    and ((select public.dc_current_team_role()) = 'admin' or project_id in (select public.dc_my_project_ids())));
create policy "Reviewers update post approval requests" on public.dc_post_approval_requests for update to authenticated
  using ((select public.dc_current_team_role()) = 'admin'
    or (project_id in (select id from public.dc_sm_projects where dc_sm_projects.manager_id = (select public.dc_current_team_member_id()))));
create policy "Admins delete post approval requests" on public.dc_post_approval_requests for delete to authenticated
  using ((select public.dc_current_team_role()) = 'admin');

-- dc_shoot_bookings
create policy "Portal users read own shoot bookings" on public.dc_shoot_bookings for select to authenticated
  using (client_id = (select public.dc_current_profile_client_id()));
create policy "Team read shoot bookings" on public.dc_shoot_bookings for select to authenticated
  using ((select public.dc_is_delivery_team()));
create policy "Portal users create own shoot bookings" on public.dc_shoot_bookings for insert to authenticated
  with check (client_id = (select public.dc_current_profile_client_id())
    and status = 'booked'
    and ((shoot_date + start_time) > (now() at time zone 'Asia/Kolkata')));
create policy "Portal users cancel own shoot bookings" on public.dc_shoot_bookings for update to authenticated
  using (client_id = (select public.dc_current_profile_client_id()) and status = 'booked')
  with check (client_id = (select public.dc_current_profile_client_id()) and status in ('booked', 'cancelled'));
create policy "Team edit shoot bookings" on public.dc_shoot_bookings for update to authenticated
  using ((select public.dc_is_shoot_booking_editor()));
create policy "Team delete shoot bookings" on public.dc_shoot_bookings for delete to authenticated
  using ((select public.dc_is_shoot_booking_editor()));

-- dc_tasks
create policy "Portal users read accessible tasks" on public.dc_tasks for select to authenticated
  using (public.dc_client_can_access_task(id));
create policy "Team read tasks" on public.dc_tasks for select to authenticated
  using ((select public.dc_is_task_manager())
    or (((select public.dc_current_team_member_id()) = created_by_team_member_id) or ((select public.dc_current_team_member_id()) = reviewer_id))
    or public.dc_works_on_task_project(sm_project_id, dev_project_id, other_project_id)
    or public.dc_is_linked_to_task(id, parent_id));
create policy "Team create tasks" on public.dc_tasks for insert to authenticated
  with check (created_by_team_member_id = (select public.dc_current_team_member_id())
    and ((select public.dc_is_task_manager()) or (parent_id is null and public.dc_works_on_task_project(sm_project_id, dev_project_id, other_project_id)) or (parent_id is not null and public.dc_can_see_task(parent_id))));
create policy "Team update tasks" on public.dc_tasks for update to authenticated
  using ((select public.dc_is_task_manager())
    or public.dc_manages_task_project(sm_project_id, dev_project_id, other_project_id)
    or created_by_team_member_id = (select public.dc_current_team_member_id())
    or public.dc_is_task_assignee(id))
  with check ((select public.dc_current_team_member_id()) is not null);
create policy "Team delete tasks" on public.dc_tasks for delete to authenticated
  using ((select public.dc_is_task_manager())
    or public.dc_manages_task_project(sm_project_id, dev_project_id, other_project_id)
    or (created_by_team_member_id = (select public.dc_current_team_member_id()) and status = 'todo'));

-- dc_task_assignees
create policy "Portal users read accessible task assignees" on public.dc_task_assignees for select to authenticated
  using (public.dc_client_can_access_task(task_id));
create policy "Team read task assignees" on public.dc_task_assignees for select to authenticated
  using (public.dc_can_see_task(task_id));
create policy "Team write task assignees" on public.dc_task_assignees for all to authenticated
  using (public.dc_can_manage_task_people(task_id));

-- dc_task_followers
create policy "Portal users read accessible task followers" on public.dc_task_followers for select to authenticated
  using (public.dc_client_can_access_task(task_id));
create policy "Team read task followers" on public.dc_task_followers for select to authenticated
  using (public.dc_can_see_task(task_id));
create policy "Team write task followers" on public.dc_task_followers for all to authenticated
  using (public.dc_can_manage_task_people(task_id));

-- dc_task_dependencies
create policy "Portal users read accessible task dependencies" on public.dc_task_dependencies for select to authenticated
  using (public.dc_client_can_access_task(task_id));
create policy "Team read task dependencies" on public.dc_task_dependencies for select to authenticated
  using (public.dc_can_see_task(task_id));
create policy "Team delete task dependencies" on public.dc_task_dependencies for delete to authenticated
  using (public.dc_can_edit_task_checklist(task_id));

-- dc_task_checklist_items
create policy "Read own task checklist items" on public.dc_task_checklist_items for select to authenticated
  using (created_by = (select public.dc_current_team_member_id()) and public.dc_can_see_task(task_id));
create policy "Add own task checklist items" on public.dc_task_checklist_items for insert to authenticated
  with check (created_by = (select public.dc_current_team_member_id())
    and public.dc_can_edit_task_checklist(task_id));
create policy "Change own task checklist items" on public.dc_task_checklist_items for update to authenticated
  using (created_by = (select public.dc_current_team_member_id()) and public.dc_can_see_task(task_id))
  with check (created_by = (select public.dc_current_team_member_id()));
create policy "Delete own task checklist items" on public.dc_task_checklist_items for delete to authenticated
  using (created_by = (select public.dc_current_team_member_id()) and public.dc_can_see_task(task_id));

-- dc_task_comments
create policy "Portal users read accessible task messages" on public.dc_task_comments for select to authenticated
  using (public.dc_client_can_access_task(task_id));
create policy "Team read task comments" on public.dc_task_comments for select to authenticated
  using (public.dc_can_see_task(task_id));
create policy "Portal users insert own task messages" on public.dc_task_comments for insert to authenticated
  with check (author_client_id = (select public.dc_current_profile_client_id())
    and public.dc_client_can_access_task(task_id));
create policy "Team post task comments" on public.dc_task_comments for insert to authenticated
  with check (author_team_member_id = (select public.dc_current_team_member_id())
    and public.dc_can_see_task(task_id));
create policy "Portal users update own task messages" on public.dc_task_comments for update to authenticated
  using (author_client_id = (select public.dc_current_profile_client_id()));
create policy "Team update task comments" on public.dc_task_comments for update to authenticated
  using (author_team_member_id = (select public.dc_current_team_member_id())
    or (select public.dc_is_task_manager()))
  with check ((select public.dc_current_team_member_id()) is not null);
create policy "Portal users delete own task messages" on public.dc_task_comments for delete to authenticated
  using (author_client_id = (select public.dc_current_profile_client_id()));
create policy "Team delete task comments" on public.dc_task_comments for delete to authenticated
  using (author_team_member_id = (select public.dc_current_team_member_id())
    or (select public.dc_is_task_manager()));

-- dc_task_comment_reads
create policy "Team manage own comment reads" on public.dc_task_comment_reads for all to authenticated
  using ((select public.dc_is_team_profile())
    and team_member_id = (select public.dc_current_team_member_id()));

-- dc_task_attachments
create policy "Portal users read task attachments" on public.dc_task_attachments for select to authenticated
  using (deleted_at is null and public.dc_client_can_access_task(task_id));
create policy "Team read task attachments" on public.dc_task_attachments for select to authenticated
  using (public.dc_can_see_task(task_id));
create policy "Team add task attachments" on public.dc_task_attachments for insert to authenticated
  with check (uploaded_by = (select public.dc_current_team_member_id()) and public.dc_can_see_task(task_id));
create policy "Team delete task attachments" on public.dc_task_attachments for update to authenticated
  using (uploaded_by = (select public.dc_current_team_member_id()) or (select public.dc_is_task_manager()))
  with check ((select public.dc_current_team_member_id()) is not null);

-- dc_task_activity
create policy "Team read task activity" on public.dc_task_activity for select to authenticated
  using (public.dc_can_see_task(task_id));

-- dc_task_saved_views
create policy "Team read own and shared task views" on public.dc_task_saved_views for select to authenticated
  using ((select public.dc_current_team_member_id()) is not null
    and (team_member_id = (select public.dc_current_team_member_id()) or shared));
create policy "Team create own task views" on public.dc_task_saved_views for insert to authenticated
  with check (team_member_id = (select public.dc_current_team_member_id()));
create policy "Owner or manager delete task views" on public.dc_task_saved_views for delete to authenticated
  using ((select public.dc_current_team_member_id()) is not null
    and (team_member_id = (select public.dc_current_team_member_id()) or (select public.dc_is_task_manager())));

-- dc_team_todos
create policy "Team manage own todos" on public.dc_team_todos for all to authenticated
  using (team_member_id = (select public.dc_current_team_member_id()));

-- dc_leads
create policy "CRM read leads" on public.dc_leads for select to authenticated
  using ((select public.dc_is_crm_admin())
    or (deleted_at is null and (select public.dc_is_crm_manager()))
    or (deleted_at is null and (select public.dc_is_crm_user()) and (owner_id = (select public.dc_current_team_member_id()) or owner_id is null)));
create policy "CRM insert leads" on public.dc_leads for insert to authenticated
  with check ((select public.dc_is_crm_manager())
    or ((select public.dc_is_crm_user()) and owner_id = (select public.dc_current_team_member_id())));
create policy "CRM update leads" on public.dc_leads for update to authenticated
  using ((select public.dc_is_crm_admin())
    or (deleted_at is null and (select public.dc_is_crm_manager()))
    or (deleted_at is null and (select public.dc_is_crm_user()) and owner_id = (select public.dc_current_team_member_id())))
  with check ((select public.dc_is_crm_manager())
    or ((select public.dc_is_crm_user()) and owner_id = (select public.dc_current_team_member_id())));
create policy "CRM admins hard delete leads" on public.dc_leads for delete to authenticated
  using ((select public.dc_is_crm_admin()));

-- dc_lead_notes
create policy "CRM read lead notes" on public.dc_lead_notes for select to authenticated
  using (public.dc_crm_can_view_lead(lead_id));
create policy "CRM add lead notes" on public.dc_lead_notes for insert to authenticated
  with check (public.dc_crm_can_edit_lead(lead_id));
create policy "CRM edit own lead notes" on public.dc_lead_notes for update to authenticated
  using (public.dc_crm_can_view_lead(lead_id)
    and (author_id = (select public.dc_current_team_member_id()) or (select public.dc_is_crm_admin())))
  with check (public.dc_crm_can_view_lead(lead_id));
create policy "CRM delete own lead notes" on public.dc_lead_notes for delete to authenticated
  using (public.dc_crm_can_view_lead(lead_id)
    and (author_id = (select public.dc_current_team_member_id()) or (select public.dc_is_crm_admin())));

-- dc_lead_follow_ups
create policy "CRM read lead follow ups" on public.dc_lead_follow_ups for select to authenticated
  using (public.dc_crm_can_view_lead(lead_id));
create policy "CRM write lead follow ups" on public.dc_lead_follow_ups for all to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));

-- dc_lead_tasks
create policy "CRM read lead tasks" on public.dc_lead_tasks for select to authenticated
  using (public.dc_crm_can_view_lead(lead_id));
create policy "CRM write lead tasks" on public.dc_lead_tasks for all to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));

-- dc_lead_meetings
create policy "CRM read lead meetings" on public.dc_lead_meetings for select to authenticated
  using (public.dc_crm_can_view_lead(lead_id));
create policy "CRM write lead meetings" on public.dc_lead_meetings for all to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));

-- dc_lead_calls
create policy "CRM read lead calls" on public.dc_lead_calls for select to authenticated
  using (public.dc_crm_can_view_lead(lead_id));
create policy "CRM write lead calls" on public.dc_lead_calls for all to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));

-- dc_lead_stage_history
create policy "CRM read stage history" on public.dc_lead_stage_history for select to authenticated
  using (public.dc_crm_can_view_lead(lead_id));

-- dc_assignment_rules
create policy "CRM managers read assignment rules" on public.dc_assignment_rules for select to authenticated
  using ((select public.dc_is_crm_manager()));
create policy "Admins manage assignment rules" on public.dc_assignment_rules for all to authenticated
  using ((select public.dc_is_crm_admin()));

-- dc_crm_picklists
create policy "Team read crm picklists" on public.dc_crm_picklists for select to authenticated
  using ((select public.dc_is_team_profile()));
create policy "Admins manage crm picklists" on public.dc_crm_picklists for all to authenticated
  using ((select public.dc_is_crm_admin()));

-- dc_crm_settings
create policy "Team read crm settings" on public.dc_crm_settings for select to authenticated
  using ((select public.dc_is_team_profile()));
create policy "Admins update crm settings" on public.dc_crm_settings for update to authenticated
  using ((select public.dc_is_crm_admin()));

-- dc_crm_saved_views
create policy "Users manage own saved views" on public.dc_crm_saved_views for all to authenticated
  using (team_member_id = (select public.dc_current_team_member_id()));

-- dc_crm_user_preferences
create policy "Users manage own crm preferences" on public.dc_crm_user_preferences for all to authenticated
  using (team_member_id = (select public.dc_current_team_member_id()));

-- dc_growth_ad_accounts
create policy "Growth ad accounts client read" on public.dc_growth_ad_accounts for select to authenticated
  using (client_id = (select public.dc_current_profile_client_id()));
create policy "Growth ad accounts team all" on public.dc_growth_ad_accounts for all to authenticated
  using ((select public.dc_is_delivery_team()));

-- dc_growth_adsets
create policy "Growth ad adsets by account" on public.dc_growth_adsets for all to authenticated
  using (ad_account_id in (select id from public.dc_growth_ad_accounts));

-- dc_growth_ads
create policy "Growth ads by account" on public.dc_growth_ads for all to authenticated
  using (ad_account_id in (select id from public.dc_growth_ad_accounts));

-- dc_growth_campaign_daily_metrics
create policy "Growth ad campaign daily metrics by account" on public.dc_growth_campaign_daily_metrics for all to authenticated
  using (ad_account_id in (select id from public.dc_growth_ad_accounts));

-- dc_growth_adset_daily_metrics
create policy "Growth ad adset daily metrics by account" on public.dc_growth_adset_daily_metrics for all to authenticated
  using (ad_account_id in (select id from public.dc_growth_ad_accounts));

-- dc_growth_ad_daily_metrics
create policy "Growth ad daily metrics by account" on public.dc_growth_ad_daily_metrics for all to authenticated
  using (ad_account_id in (select id from public.dc_growth_ad_accounts));

-- dc_growth_benchmarks
create policy "Read benchmarks" on public.dc_growth_benchmarks for select to authenticated
  using (ad_account_id in (select id from public.dc_growth_ad_accounts));
create policy "Propose benchmarks" on public.dc_growth_benchmarks for insert to authenticated
  with check (ad_account_id in (select id from public.dc_growth_ad_accounts)
    and (status = 'pending' or (select public.dc_current_team_role()) in ('admin', 'manager')));
create policy "Managers change benchmarks" on public.dc_growth_benchmarks for update to authenticated
  using ((select public.dc_current_team_role()) in ('admin', 'manager'));

-- dc_growth_organic_accounts
create policy "Growth organic accounts client read" on public.dc_growth_organic_accounts for select to authenticated
  using (client_id = (select public.dc_current_profile_client_id()));
create policy "Growth organic accounts team all" on public.dc_growth_organic_accounts for all to authenticated
  using ((select public.dc_is_delivery_team()));

-- dc_growth_organic_profiles
create policy "Growth organic profiles by account" on public.dc_growth_organic_profiles for all to authenticated
  using (organic_account_id in (select id from public.dc_growth_organic_accounts));

-- dc_growth_organic_posts
create policy "Growth organic posts metrics by profile" on public.dc_growth_organic_posts for all to authenticated
  using (account_id in (select id from public.dc_growth_organic_profiles));

-- dc_growth_organic_daily_followers
create policy "Growth organic daily followers by profile" on public.dc_growth_organic_daily_followers for all to authenticated
  using (account_id in (select id from public.dc_growth_organic_profiles));

-- dc_notifications
create policy "Team read own notifications" on public.dc_notifications for select to authenticated
  using (recipient_team_member_id = (select public.dc_current_team_member_id())
    or (notification_type = 'approval' and (select public.dc_current_team_role()) in ('admin', 'manager')));
create policy "Team create notifications" on public.dc_notifications for insert to authenticated
  with check ((select public.dc_is_team_profile()));
create policy "Team update own notifications" on public.dc_notifications for update to authenticated
  using (recipient_team_member_id = (select public.dc_current_team_member_id())
    or (notification_type = 'approval' and (select public.dc_current_team_role()) in ('admin', 'manager')));

-- dc_audit_log
create policy "CRM read audit log" on public.dc_audit_log for select to authenticated
  using ((select public.dc_is_crm_admin())
    or (entity_type = 'lead' and public.dc_crm_can_view_lead(entity_id))
    or (entity_type = 'client' and (select public.dc_current_team_role()) in ('manager', 'sales_manager')));
create policy "CRM insert own audit rows" on public.dc_audit_log for insert to authenticated
  with check ((select public.dc_is_crm_user())
    and actor_id = (select public.dc_current_team_member_id())
    and entity_type in ('lead_import', 'lead_export', 'lead_bulk'));

-- storage.objects
create policy "dc Portal users read task files" on storage.objects for select to authenticated
  using ((bucket_id = 'task-attachments')
    and public.dc_client_can_access_task(public.dc_task_file_task_id(name)));
create policy "dc Team read task files" on storage.objects for select to authenticated
  using ((bucket_id = 'task-attachments') and public.dc_can_see_task(public.dc_task_file_task_id(name)));
create policy "dc Team add task files" on storage.objects for insert to authenticated
  with check ((bucket_id = 'task-attachments') and public.dc_can_see_task(public.dc_task_file_task_id(name)));

-- The policies above decide per row. This lets a signed-in person reach the tables at all
grant select, insert, update, delete on
  public.dc_team_members,
  public.dc_clients,
  public.dc_profiles,
  public.dc_sm_projects,
  public.dc_sm_project_team_members,
  public.dc_dev_projects,
  public.dc_dev_project_team_members,
  public.dc_other_projects,
  public.dc_other_project_team_members,
  public.dc_project_messages,
  public.dc_production_plans,
  public.dc_production_plan_team_members,
  public.dc_posts,
  public.dc_production_plan_items,
  public.dc_post_approval_requests,
  public.dc_shoot_bookings,
  public.dc_tasks,
  public.dc_task_assignees,
  public.dc_task_followers,
  public.dc_task_dependencies,
  public.dc_task_checklist_items,
  public.dc_task_comments,
  public.dc_task_comment_reads,
  public.dc_task_attachments,
  public.dc_task_activity,
  public.dc_task_saved_views,
  public.dc_team_todos,
  public.dc_leads,
  public.dc_lead_notes,
  public.dc_lead_follow_ups,
  public.dc_lead_tasks,
  public.dc_lead_meetings,
  public.dc_lead_calls,
  public.dc_lead_stage_history,
  public.dc_assignment_rules,
  public.dc_crm_picklists,
  public.dc_crm_settings,
  public.dc_crm_saved_views,
  public.dc_crm_user_preferences,
  public.dc_growth_ad_accounts,
  public.dc_growth_adsets,
  public.dc_growth_ads,
  public.dc_growth_campaign_daily_metrics,
  public.dc_growth_adset_daily_metrics,
  public.dc_growth_ad_daily_metrics,
  public.dc_growth_benchmarks,
  public.dc_growth_organic_accounts,
  public.dc_growth_organic_profiles,
  public.dc_growth_organic_posts,
  public.dc_growth_organic_daily_followers,
  public.dc_notifications,
  public.dc_audit_log
to authenticated;
grant usage on sequence public.dc_task_key_seq to authenticated;

-- Which functions may be called from outside. Without this, everyone could call every function

revoke execute on function
  public.dc_can_edit_task_checklist,
  public.dc_can_manage_task_people,
  public.dc_can_see_task,
  public.dc_client_can_access_task,
  public.dc_clients_audit,
  public.dc_convert_lead_to_client,
  public.dc_crm_audit,
  public.dc_crm_bulk_update_leads,
  public.dc_crm_can_edit_lead,
  public.dc_crm_can_view_lead,
  public.dc_crm_fallback_owner,
  public.dc_crm_find_duplicates,
  public.dc_crm_follow_up_due_at,
  public.dc_crm_merge_leads,
  public.dc_crm_phone_digits,
  public.dc_crm_pick_owner,
  public.dc_current_profile_client_id,
  public.dc_current_team_member_id,
  public.dc_current_team_role,
  public.dc_fetch_shared_production_plan,
  public.dc_fetch_shared_project,
  public.dc_fetch_shoot_busy_slots,
  public.dc_guard_assigned_work,
  public.dc_guard_plan_item_approvals,
  public.dc_guard_task_workflow,
  public.dc_handle_client_deleted,
  public.dc_handle_client_portal_link,
  public.dc_handle_new_user,
  public.dc_handle_team_member_deleted,
  public.dc_handle_team_member_portal_link,
  public.dc_handle_updated_at,
  public.dc_inherit_task_project,
  public.dc_is_crm_admin,
  public.dc_is_crm_manager,
  public.dc_is_crm_user,
  public.dc_is_delivery_team,
  public.dc_is_linked_to_task,
  public.dc_is_shoot_booking_editor,
  public.dc_is_task_assignee,
  public.dc_is_task_manager,
  public.dc_is_team_profile,
  public.dc_lead_activity_after_write,
  public.dc_lead_activity_before_write,
  public.dc_lead_follow_ups_before_write,
  public.dc_lead_follow_ups_sync_lead,
  public.dc_leads_after_write,
  public.dc_leads_before_write,
  public.dc_link_profile_by_email,
  public.dc_log_task_field_changes,
  public.dc_manages_task_project,
  public.dc_move_child_tasks,
  public.dc_my_plan_ids,
  public.dc_my_project_ids,
  public.dc_set_task_completed_at,
  public.submit_website_lead,
  public.dc_task_add_dependency,
  public.dc_task_bulk,
  public.dc_task_file_task_id,
  public.dc_task_reschedule,
  public.dc_task_transition,
  public.dc_task_unread_counts,
  public.dc_works_on_task_project
from public, anon, authenticated;

-- Signed in
grant execute on function
  public.dc_can_edit_task_checklist,
  public.dc_can_manage_task_people,
  public.dc_can_see_task,
  public.dc_client_can_access_task,
  public.dc_convert_lead_to_client,
  public.dc_crm_bulk_update_leads,
  public.dc_crm_can_edit_lead,
  public.dc_crm_can_view_lead,
  public.dc_crm_fallback_owner,
  public.dc_crm_find_duplicates,
  public.dc_crm_follow_up_due_at,
  public.dc_crm_merge_leads,
  public.dc_crm_phone_digits,
  public.dc_crm_pick_owner,
  public.dc_current_profile_client_id,
  public.dc_current_team_member_id,
  public.dc_current_team_role,
  public.dc_fetch_shared_production_plan,
  public.dc_fetch_shared_project,
  public.dc_fetch_shoot_busy_slots,
  public.dc_is_crm_admin,
  public.dc_is_crm_manager,
  public.dc_is_crm_user,
  public.dc_is_delivery_team,
  public.dc_is_linked_to_task,
  public.dc_is_shoot_booking_editor,
  public.dc_is_task_assignee,
  public.dc_is_task_manager,
  public.dc_is_team_profile,
  public.dc_link_profile_by_email,
  public.dc_manages_task_project,
  public.dc_my_plan_ids,
  public.dc_my_project_ids,
  public.submit_website_lead,
  public.dc_task_add_dependency,
  public.dc_task_bulk,
  public.dc_task_file_task_id,
  public.dc_task_reschedule,
  public.dc_task_transition,
  public.dc_task_unread_counts,
  public.dc_works_on_task_project
to authenticated;

-- Without a login: the share links and the forms of the website
grant execute on function
  public.dc_fetch_shared_project,
  public.dc_fetch_shared_production_plan,
  public.submit_website_lead
to anon;

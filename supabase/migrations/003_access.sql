-- 3 of 4: who may see and change what.
-- Every query runs with the login of the person who asks. No policy for something means: nobody may do it.
-- dc_permission answers 'all', 'own' or null for the role of the person who asks. "all" never reaches further than what
-- they may read, so the rules to change and delete repeat the rule to read.
-- "Only own organisation" is restrictive: it counts on top of all other rules of a table, for reading, adding, changing and
-- deleting. A table without it belongs to a row of such a table, and its rules go through that row.

-- dc_organisations. The grants below say which columns an admin may change
create policy "Team and clients read their organisation" on public.dc_organisations for select to authenticated
  using (id = (select public.dc_current_organisation_id()));
create policy "Admins change their organisation" on public.dc_organisations for update to authenticated
  using (id = (select public.dc_current_organisation_id()) and (select public.dc_is_admin()));

-- dc_organisation_keys. Clients read them too, because they may update their own numbers. The keys are encrypted
create policy "Team and clients read the keys of their organisation" on public.dc_organisation_keys for select to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Admins manage the keys of their organisation" on public.dc_organisation_keys for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()) and (select public.dc_is_admin()));

-- dc_roles
create policy "Only own organisation" on public.dc_roles as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Team read roles" on public.dc_roles for select to authenticated
  using ((select public.dc_is_team_profile()));
create policy "Admins manage roles except the admin role" on public.dc_roles for all to authenticated
  using ((select public.dc_is_admin()) and not is_admin);

-- dc_team_members
create policy "Only own organisation" on public.dc_team_members as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Team and clients read team members" on public.dc_team_members for select to authenticated
  using ((select public.dc_is_team_profile()) or (select public.dc_current_profile_client_id()) is not null);
create policy "Admins manage team members" on public.dc_team_members for all to authenticated
  using ((select public.dc_is_admin()));

-- dc_clients
create policy "Only own organisation" on public.dc_clients as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Portal users read own client" on public.dc_clients for select to authenticated
  using (id = (select public.dc_current_profile_client_id()));
-- Asks for a team member first, so a client skips the slow checks. The projects do the same
create policy "Team read clients" on public.dc_clients for select to authenticated
  using ((select public.dc_is_team_profile()) and ((select public.dc_permission('clients', 'read')) = 'all'
    or ((select public.dc_permission('clients', 'read')) = 'own' and created_by = (select public.dc_current_team_member_id()))
    or (select public.dc_permission('leads', 'read')) is not null
    or id in (select public.dc_my_client_ids())));
create policy "Team create clients" on public.dc_clients for insert to authenticated
  with check ((select public.dc_permission('clients', 'create')) is not null);
create policy "Team update clients" on public.dc_clients for update to authenticated
  using (((select public.dc_permission('clients', 'update')) = 'all'
      and ((select public.dc_permission('clients', 'read')) = 'all' or created_by = (select public.dc_current_team_member_id()) or id in (select public.dc_my_client_ids())))
    or ((select public.dc_permission('clients', 'update')) = 'own' and created_by = (select public.dc_current_team_member_id())));
create policy "Team delete clients" on public.dc_clients for delete to authenticated
  using (((select public.dc_permission('clients', 'delete')) = 'all'
      and ((select public.dc_permission('clients', 'read')) = 'all' or created_by = (select public.dc_current_team_member_id()) or id in (select public.dc_my_client_ids())))
    or ((select public.dc_permission('clients', 'delete')) = 'own' and created_by = (select public.dc_current_team_member_id())));

-- dc_profiles
create policy "Users read own profile" on public.dc_profiles for select to authenticated
  using (id = auth.uid());

-- dc_sm_projects
create policy "Only own organisation" on public.dc_sm_projects as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Portal users read own sm projects" on public.dc_sm_projects for select to authenticated
  using (client_id = (select public.dc_current_profile_client_id()));
create policy "Team read sm projects" on public.dc_sm_projects for select to authenticated
  using ((select public.dc_is_team_profile()) and ((select public.dc_permission('projects', 'read')) = 'all'
    or ((select public.dc_permission('projects', 'read')) = 'own' and (
      (select public.dc_current_team_member_id()) in (manager_id, created_by) or id in (select public.dc_my_project_ids())))
    or id in (select t.sm_project_id from public.dc_tasks t)));
create policy "Team create sm projects" on public.dc_sm_projects for insert to authenticated
  with check ((select public.dc_permission('projects', 'create')) is not null);
create policy "Team update sm projects" on public.dc_sm_projects for update to authenticated
  using ((((select public.dc_permission('projects', 'update')) = 'all' or (select public.dc_permission('projects', 'socials')) is not null)
      and ((select public.dc_permission('projects', 'read')) = 'all' or id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'update')) = 'own' and created_by = (select public.dc_current_team_member_id()))
    or ((select public.dc_permission('projects', 'read')) is not null and manager_id = (select public.dc_current_team_member_id())))
  with check ((select public.dc_is_team_profile()));
create policy "Team delete sm projects" on public.dc_sm_projects for delete to authenticated
  using (((select public.dc_permission('projects', 'delete')) = 'all'
      and ((select public.dc_permission('projects', 'read')) = 'all' or id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'delete')) = 'own' and created_by = (select public.dc_current_team_member_id())));

-- dc_sm_project_team_members
create policy "Only own organisation" on public.dc_sm_project_team_members as restrictive for all to authenticated
  using (project_id in (select id from public.dc_sm_projects))
  with check (project_id in (select id from public.dc_sm_projects)
    and member_id in (select id from public.dc_team_members));
create policy "Read sm project team members" on public.dc_sm_project_team_members for select to authenticated
  using (project_id in (select id from public.dc_sm_projects));
create policy "Team manage sm project team members" on public.dc_sm_project_team_members for all to authenticated
  using (((select public.dc_permission('projects', 'update')) = 'all'
      and ((select public.dc_permission('projects', 'read')) = 'all' or project_id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'update')) = 'own'
      and project_id in (select id from public.dc_sm_projects where created_by = (select public.dc_current_team_member_id()))));
create policy "Creators add sm project team members" on public.dc_sm_project_team_members for insert to authenticated
  with check ((select public.dc_permission('projects', 'create')) is not null
    and project_id in (select id from public.dc_sm_projects where created_by = (select public.dc_current_team_member_id())));

-- dc_dev_projects
create policy "Only own organisation" on public.dc_dev_projects as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Portal users read own dev projects" on public.dc_dev_projects for select to authenticated
  using (client_id = (select public.dc_current_profile_client_id()));
create policy "Team read dev projects" on public.dc_dev_projects for select to authenticated
  using ((select public.dc_is_team_profile()) and ((select public.dc_permission('projects', 'read')) = 'all'
    or ((select public.dc_permission('projects', 'read')) = 'own' and (
      (select public.dc_current_team_member_id()) in (manager_id, created_by) or id in (select public.dc_my_project_ids())))
    or id in (select t.dev_project_id from public.dc_tasks t)));
create policy "Team create dev projects" on public.dc_dev_projects for insert to authenticated
  with check ((select public.dc_permission('projects', 'create')) is not null);
create policy "Team update dev projects" on public.dc_dev_projects for update to authenticated
  using ((((select public.dc_permission('projects', 'update')) = 'all' or (select public.dc_permission('projects', 'socials')) is not null)
      and ((select public.dc_permission('projects', 'read')) = 'all' or id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'update')) = 'own' and created_by = (select public.dc_current_team_member_id()))
    or ((select public.dc_permission('projects', 'read')) is not null and manager_id = (select public.dc_current_team_member_id())))
  with check ((select public.dc_is_team_profile()));
create policy "Team delete dev projects" on public.dc_dev_projects for delete to authenticated
  using (((select public.dc_permission('projects', 'delete')) = 'all'
      and ((select public.dc_permission('projects', 'read')) = 'all' or id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'delete')) = 'own' and created_by = (select public.dc_current_team_member_id())));

-- dc_dev_project_team_members
create policy "Only own organisation" on public.dc_dev_project_team_members as restrictive for all to authenticated
  using (project_id in (select id from public.dc_dev_projects))
  with check (project_id in (select id from public.dc_dev_projects)
    and member_id in (select id from public.dc_team_members));
create policy "Read dev project team members" on public.dc_dev_project_team_members for select to authenticated
  using (project_id in (select id from public.dc_dev_projects));
create policy "Team manage dev project team members" on public.dc_dev_project_team_members for all to authenticated
  using (((select public.dc_permission('projects', 'update')) = 'all'
      and ((select public.dc_permission('projects', 'read')) = 'all' or project_id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'update')) = 'own'
      and project_id in (select id from public.dc_dev_projects where created_by = (select public.dc_current_team_member_id()))));
create policy "Creators add dev project team members" on public.dc_dev_project_team_members for insert to authenticated
  with check ((select public.dc_permission('projects', 'create')) is not null
    and project_id in (select id from public.dc_dev_projects where created_by = (select public.dc_current_team_member_id())));

-- dc_other_projects
create policy "Only own organisation" on public.dc_other_projects as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Portal users read own other projects" on public.dc_other_projects for select to authenticated
  using (client_id = (select public.dc_current_profile_client_id()));
create policy "Team read other projects" on public.dc_other_projects for select to authenticated
  using ((select public.dc_is_team_profile()) and ((select public.dc_permission('projects', 'read')) = 'all'
    or ((select public.dc_permission('projects', 'read')) = 'own' and (
      (select public.dc_current_team_member_id()) in (manager_id, created_by) or id in (select public.dc_my_project_ids())))
    or id in (select t.other_project_id from public.dc_tasks t)));
create policy "Team create other projects" on public.dc_other_projects for insert to authenticated
  with check ((select public.dc_permission('projects', 'create')) is not null);
create policy "Team update other projects" on public.dc_other_projects for update to authenticated
  using ((((select public.dc_permission('projects', 'update')) = 'all' or (select public.dc_permission('projects', 'socials')) is not null)
      and ((select public.dc_permission('projects', 'read')) = 'all' or id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'update')) = 'own' and created_by = (select public.dc_current_team_member_id()))
    or ((select public.dc_permission('projects', 'read')) is not null and manager_id = (select public.dc_current_team_member_id())))
  with check ((select public.dc_is_team_profile()));
create policy "Team delete other projects" on public.dc_other_projects for delete to authenticated
  using (((select public.dc_permission('projects', 'delete')) = 'all'
      and ((select public.dc_permission('projects', 'read')) = 'all' or id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'delete')) = 'own' and created_by = (select public.dc_current_team_member_id())));

-- dc_other_project_team_members
create policy "Only own organisation" on public.dc_other_project_team_members as restrictive for all to authenticated
  using (project_id in (select id from public.dc_other_projects))
  with check (project_id in (select id from public.dc_other_projects)
    and member_id in (select id from public.dc_team_members));
create policy "Read other project team members" on public.dc_other_project_team_members for select to authenticated
  using (project_id in (select id from public.dc_other_projects));
create policy "Team manage other project team members" on public.dc_other_project_team_members for all to authenticated
  using (((select public.dc_permission('projects', 'update')) = 'all'
      and ((select public.dc_permission('projects', 'read')) = 'all' or project_id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'update')) = 'own'
      and project_id in (select id from public.dc_other_projects where created_by = (select public.dc_current_team_member_id()))));
create policy "Creators add other project team members" on public.dc_other_project_team_members for insert to authenticated
  with check ((select public.dc_permission('projects', 'create')) is not null
    and project_id in (select id from public.dc_other_projects where created_by = (select public.dc_current_team_member_id())));

-- dc_production_plans
create policy "Only own organisation" on public.dc_production_plans as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Portal users read own production plans" on public.dc_production_plans for select to authenticated
  using (client_id = (select public.dc_current_profile_client_id()));
create policy "Team read production plans" on public.dc_production_plans for select to authenticated
  using ((select public.dc_permission('productionPlans', 'read')) = 'all'
    or ((select public.dc_permission('productionPlans', 'read')) = 'own' and (
      (select public.dc_current_team_member_id()) in (manager_id, shoot_incharge_id, created_by) or id in (select public.dc_my_plan_ids()))));
create policy "Team create production plans" on public.dc_production_plans for insert to authenticated
  with check ((select public.dc_permission('productionPlans', 'create')) is not null);
create policy "Team update production plans" on public.dc_production_plans for update to authenticated
  using (((select public.dc_permission('productionPlans', 'update')) = 'all'
      and ((select public.dc_permission('productionPlans', 'read')) = 'all' or id in (select public.dc_my_plan_ids())))
    or ((select public.dc_permission('productionPlans', 'update')) = 'own' and created_by = (select public.dc_current_team_member_id()))
    or ((select public.dc_permission('productionPlans', 'read')) is not null and manager_id = (select public.dc_current_team_member_id())))
  with check ((select public.dc_is_team_profile()));
create policy "Team delete production plans" on public.dc_production_plans for delete to authenticated
  using (((select public.dc_permission('productionPlans', 'delete')) = 'all'
      and ((select public.dc_permission('productionPlans', 'read')) = 'all' or id in (select public.dc_my_plan_ids())))
    or ((select public.dc_permission('productionPlans', 'delete')) = 'own' and created_by = (select public.dc_current_team_member_id())));

-- dc_production_plan_team_members
create policy "Only own organisation" on public.dc_production_plan_team_members as restrictive for all to authenticated
  using (production_plan_id in (select id from public.dc_production_plans))
  with check (production_plan_id in (select id from public.dc_production_plans)
    and member_id in (select id from public.dc_team_members));
create policy "Read production plan team members" on public.dc_production_plan_team_members for select to authenticated
  using (production_plan_id in (select id from public.dc_production_plans));
create policy "Team manage production plan team members" on public.dc_production_plan_team_members for all to authenticated
  using (((select public.dc_permission('productionPlans', 'update')) = 'all'
      and ((select public.dc_permission('productionPlans', 'read')) = 'all' or production_plan_id in (select public.dc_my_plan_ids())))
    or ((select public.dc_permission('productionPlans', 'update')) = 'own'
      and production_plan_id in (select id from public.dc_production_plans where created_by = (select public.dc_current_team_member_id()))));
create policy "Creators add production plan team members" on public.dc_production_plan_team_members for insert to authenticated
  with check ((select public.dc_permission('productionPlans', 'create')) is not null
    and production_plan_id in (select id from public.dc_production_plans where created_by = (select public.dc_current_team_member_id())));

-- dc_posts
create policy "Only own organisation" on public.dc_posts as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Portal users read own posts" on public.dc_posts for select to authenticated
  using (project_id in (select id from public.dc_sm_projects where dc_sm_projects.client_id = (select public.dc_current_profile_client_id())));
create policy "Team read posts" on public.dc_posts for select to authenticated
  using ((select public.dc_permission('posts', 'read')) = 'all'
    or ((select public.dc_permission('posts', 'read')) = 'own' and (
      created_by = (select public.dc_current_team_member_id()) or project_id in (select public.dc_my_project_ids()))));
-- Who approves a request also adds its post. A post for a past day needs that permission too, unless it comes from a plan
create policy "Team create posts" on public.dc_posts for insert to authenticated
  with check (((select public.dc_permission('posts', 'read')) = 'all' or project_id in (select public.dc_my_project_ids()))
    and ((select public.dc_permission('posts', 'approve')) is not null
      or ((select public.dc_permission('posts', 'create')) is not null
        and ((to_be_posted_date + to_be_posted_time::time) >= ((now() at time zone 'Asia/Kolkata') - interval '5 minutes')
          or source_production_plan_item_id in (select id from public.dc_production_plan_items)))));
create policy "Team update posts" on public.dc_posts for update to authenticated
  using (((select public.dc_permission('posts', 'update')) = 'all'
      and ((select public.dc_permission('posts', 'read')) = 'all' or created_by = (select public.dc_current_team_member_id()) or project_id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('posts', 'update')) = 'own' and created_by = (select public.dc_current_team_member_id())));
create policy "Team delete posts" on public.dc_posts for delete to authenticated
  using (((select public.dc_permission('posts', 'delete')) = 'all'
      and ((select public.dc_permission('posts', 'read')) = 'all' or created_by = (select public.dc_current_team_member_id()) or project_id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('posts', 'delete')) = 'own' and created_by = (select public.dc_current_team_member_id())));

-- dc_production_plan_items
create policy "Portal users read own production plan items" on public.dc_production_plan_items for select to authenticated
  using (exists (select 1 from public.dc_production_plans p where (p.id = dc_production_plan_items.production_plan_id and p.client_id = (select public.dc_current_profile_client_id()))));
create policy "Portal users update own production plan items" on public.dc_production_plan_items for update to authenticated
  using (exists (select 1 from public.dc_production_plans p where (p.id = dc_production_plan_items.production_plan_id and p.client_id = (select public.dc_current_profile_client_id()))));
create policy "Team read production plan items" on public.dc_production_plan_items for select to authenticated
  using ((select public.dc_is_team_profile()) and production_plan_id in (select id from public.dc_production_plans));
create policy "Team add production plan items" on public.dc_production_plan_items for insert to authenticated
  with check ((select public.dc_permission('productionPlans', 'contents')) is not null
    and production_plan_id in (select id from public.dc_production_plans));
-- Everyone on the plan, because its manager and shoot incharge give approvals. A trigger checks which fields (file 2)
create policy "Team update production plan items" on public.dc_production_plan_items for update to authenticated
  using ((select public.dc_is_team_profile()) and production_plan_id in (select id from public.dc_production_plans));
create policy "Team delete production plan items" on public.dc_production_plan_items for delete to authenticated
  using ((select public.dc_permission('productionPlans', 'contents')) is not null
    and production_plan_id in (select id from public.dc_production_plans));

-- dc_post_approval_requests
create policy "Only own organisation" on public.dc_post_approval_requests as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Team read post approval requests" on public.dc_post_approval_requests for select to authenticated
  using (requested_by_team_member_id = (select public.dc_current_team_member_id())
    or ((select public.dc_permission('posts', 'approve')) is not null
      and ((select public.dc_permission('posts', 'read')) = 'all' or project_id in (select public.dc_my_project_ids()))));
create policy "Team raise post approval requests" on public.dc_post_approval_requests for insert to authenticated
  with check (requested_by_team_member_id = (select public.dc_current_team_member_id())
    and status = 'pending'
    and reviewed_by_team_member_id is null
    and (select public.dc_permission('posts', 'create')) is not null
    and ((select public.dc_permission('posts', 'read')) = 'all' or project_id in (select public.dc_my_project_ids())));
create policy "Reviewers update post approval requests" on public.dc_post_approval_requests for update to authenticated
  using ((select public.dc_permission('posts', 'approve')) is not null
    and ((select public.dc_permission('posts', 'read')) = 'all' or project_id in (select public.dc_my_project_ids())));
create policy "Admins delete post approval requests" on public.dc_post_approval_requests for delete to authenticated
  using ((select public.dc_is_admin()));

-- dc_shoot_bookings
create policy "Only own organisation" on public.dc_shoot_bookings as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Portal users read own shoot bookings" on public.dc_shoot_bookings for select to authenticated
  using (client_id = (select public.dc_current_profile_client_id()));
create policy "Team read shoot bookings" on public.dc_shoot_bookings for select to authenticated
  using ((select public.dc_permission('shoots', 'read')) is not null);
create policy "Portal users create own shoot bookings" on public.dc_shoot_bookings for insert to authenticated
  with check (client_id = (select public.dc_current_profile_client_id())
    and status = 'booked'
    and ((shoot_date + start_time) > (now() at time zone 'Asia/Kolkata')));
create policy "Portal users cancel own shoot bookings" on public.dc_shoot_bookings for update to authenticated
  using (client_id = (select public.dc_current_profile_client_id()) and status = 'booked')
  with check (client_id = (select public.dc_current_profile_client_id()) and status in ('booked', 'cancelled'));
create policy "Team edit shoot bookings" on public.dc_shoot_bookings for update to authenticated
  using ((select public.dc_permission('shoots', 'update')) is not null);
create policy "Team delete shoot bookings" on public.dc_shoot_bookings for delete to authenticated
  using ((select public.dc_permission('shoots', 'delete')) is not null);

-- dc_tasks
create policy "Only own organisation" on public.dc_tasks as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
-- The lists behind these two rules are functions, because the rules of the projects read this table
create policy "Portal users read accessible tasks" on public.dc_tasks for select to authenticated
  using (client_visible and (select public.dc_current_profile_client_id()) is not null and (
    sm_project_id in (select public.dc_client_project_ids())
    or dev_project_id in (select public.dc_client_project_ids())
    or other_project_id in (select public.dc_client_project_ids())));
create policy "Team read tasks" on public.dc_tasks for select to authenticated
  using ((select public.dc_permission('tasks', 'read')) = 'all'
    or ((select public.dc_permission('tasks', 'read')) = 'own' and (
      (select public.dc_current_team_member_id()) in (created_by_team_member_id, reviewer_id)
      or sm_project_id in (select public.dc_my_work_project_ids())
      or dev_project_id in (select public.dc_my_work_project_ids())
      or other_project_id in (select public.dc_my_work_project_ids())
      or id in (select public.dc_my_linked_task_ids())
      or parent_id in (select public.dc_my_parent_task_ids()))));
create policy "Team create tasks" on public.dc_tasks for insert to authenticated
  with check (created_by_team_member_id = (select public.dc_current_team_member_id())
    and (select public.dc_permission('tasks', 'create')) is not null
    and ((select public.dc_permission('tasks', 'read')) = 'all'
      or (parent_id is null and public.dc_works_on_task_project(sm_project_id, dev_project_id, other_project_id))
      or (parent_id is not null and public.dc_can_see_task(parent_id))));
create policy "Team update tasks" on public.dc_tasks for update to authenticated
  using (public.dc_can_edit_task_checklist(id))
  with check ((select public.dc_current_team_member_id()) is not null);
create policy "Team delete tasks" on public.dc_tasks for delete to authenticated
  using (((select public.dc_permission('tasks', 'delete')) = 'all' and public.dc_can_see_task(id))
    or ((select public.dc_permission('tasks', 'delete')) = 'own' and (
      public.dc_manages_task_project(sm_project_id, dev_project_id, other_project_id)
      or (created_by_team_member_id = (select public.dc_current_team_member_id()) and status = 'todo'))));

-- The rules to read what belongs to a task ask for the tasks that the person may read. They name the team or the client,
-- because both read tasks but not the same parts of one.
-- A rule "for all" also counts for reading. Where its check is slow, adding, changing and deleting have their own rules

-- dc_task_assignees
create policy "Portal users read accessible task assignees" on public.dc_task_assignees for select to authenticated
  using ((select public.dc_current_profile_client_id()) is not null and task_id in (select id from public.dc_tasks));
create policy "Team read task assignees" on public.dc_task_assignees for select to authenticated
  using ((select public.dc_is_team_profile()) and task_id in (select id from public.dc_tasks));
create policy "Team add task assignees" on public.dc_task_assignees for insert to authenticated
  with check (public.dc_can_manage_task_people(task_id));
create policy "Team change task assignees" on public.dc_task_assignees for update to authenticated
  using (public.dc_can_manage_task_people(task_id));
create policy "Team remove task assignees" on public.dc_task_assignees for delete to authenticated
  using (public.dc_can_manage_task_people(task_id));

-- dc_task_followers
create policy "Portal users read accessible task followers" on public.dc_task_followers for select to authenticated
  using ((select public.dc_current_profile_client_id()) is not null and task_id in (select id from public.dc_tasks));
create policy "Team read task followers" on public.dc_task_followers for select to authenticated
  using ((select public.dc_is_team_profile()) and task_id in (select id from public.dc_tasks));
create policy "Team add task followers" on public.dc_task_followers for insert to authenticated
  with check (public.dc_can_manage_task_people(task_id));
create policy "Team change task followers" on public.dc_task_followers for update to authenticated
  using (public.dc_can_manage_task_people(task_id));
create policy "Team remove task followers" on public.dc_task_followers for delete to authenticated
  using (public.dc_can_manage_task_people(task_id));

-- dc_task_dependencies
create policy "Portal users read accessible task dependencies" on public.dc_task_dependencies for select to authenticated
  using ((select public.dc_current_profile_client_id()) is not null and task_id in (select id from public.dc_tasks));
create policy "Team read task dependencies" on public.dc_task_dependencies for select to authenticated
  using ((select public.dc_is_team_profile()) and task_id in (select id from public.dc_tasks));
create policy "Team delete task dependencies" on public.dc_task_dependencies for delete to authenticated
  using (public.dc_can_edit_task_checklist(task_id));

-- dc_task_checklist_items
create policy "Read own task checklist items" on public.dc_task_checklist_items for select to authenticated
  using (created_by = (select public.dc_current_team_member_id()) and public.dc_can_see_task(task_id));
create policy "Add own task checklist items" on public.dc_task_checklist_items for insert to authenticated
  with check (created_by = (select public.dc_current_team_member_id())
    and public.dc_can_edit_task_checklist(task_id));
create policy "Change own task checklist items" on public.dc_task_checklist_items for update to authenticated
  using (created_by = (select public.dc_current_team_member_id()) and public.dc_can_see_task(task_id));
create policy "Delete own task checklist items" on public.dc_task_checklist_items for delete to authenticated
  using (created_by = (select public.dc_current_team_member_id()) and public.dc_can_see_task(task_id));

-- dc_task_comments
create policy "Portal users read accessible task messages" on public.dc_task_comments for select to authenticated
  using ((select public.dc_current_profile_client_id()) is not null and task_id in (select id from public.dc_tasks));
create policy "Team read task comments" on public.dc_task_comments for select to authenticated
  using ((select public.dc_is_team_profile()) and task_id in (select id from public.dc_tasks));
create policy "Portal users insert own task messages" on public.dc_task_comments for insert to authenticated
  with check (author_client_id = (select public.dc_current_profile_client_id())
    and public.dc_client_can_access_task(task_id));
create policy "Team post task comments" on public.dc_task_comments for insert to authenticated
  with check (author_team_member_id = (select public.dc_current_team_member_id())
    and public.dc_can_see_task(task_id));
create policy "Portal users update own task messages" on public.dc_task_comments for update to authenticated
  using (author_client_id = (select public.dc_current_profile_client_id())
    and public.dc_client_can_access_task(task_id));
create policy "Team update task comments" on public.dc_task_comments for update to authenticated
  using (public.dc_can_see_task(task_id)
    and (author_team_member_id = (select public.dc_current_team_member_id()) or (select public.dc_permission('tasks', 'update')) = 'all'))
  with check (public.dc_can_see_task(task_id));
create policy "Portal users delete own task messages" on public.dc_task_comments for delete to authenticated
  using (author_client_id = (select public.dc_current_profile_client_id()));
create policy "Team delete task comments" on public.dc_task_comments for delete to authenticated
  using (public.dc_can_see_task(task_id)
    and (author_team_member_id = (select public.dc_current_team_member_id()) or (select public.dc_permission('tasks', 'delete')) = 'all'));

-- dc_task_files. Who may comment on a task may add files. Who added a file or manages the task may delete it
create policy "Read the files of readable tasks" on public.dc_task_files for select to authenticated
  using (task_id in (select id from public.dc_tasks));
create policy "Clients add own task files" on public.dc_task_files for insert to authenticated
  with check (author_client_id = (select public.dc_current_profile_client_id())
    and public.dc_client_can_access_task(task_id));
create policy "Team add own task files" on public.dc_task_files for insert to authenticated
  with check (author_team_member_id = (select public.dc_current_team_member_id())
    and public.dc_can_see_task(task_id));
create policy "Clients delete own task files" on public.dc_task_files for delete to authenticated
  using (author_client_id = (select public.dc_current_profile_client_id())
    and public.dc_client_can_access_task(task_id));
create policy "Team delete task files" on public.dc_task_files for delete to authenticated
  using (public.dc_can_see_task(task_id)
    and (author_team_member_id = (select public.dc_current_team_member_id())
      or (select public.dc_permission('tasks', 'update')) = 'all'
      or ((select public.dc_permission('tasks', 'update')) = 'own' and exists (select 1 from public.dc_tasks t
        where t.id = task_id and public.dc_manages_task_project(t.sm_project_id, t.dev_project_id, t.other_project_id)))));

-- dc_task_comment_reads
create policy "Team manage own comment reads" on public.dc_task_comment_reads for all to authenticated
  using ((select public.dc_is_team_profile())
    and team_member_id = (select public.dc_current_team_member_id()));

-- dc_task_activity
create policy "Team read task activity" on public.dc_task_activity for select to authenticated
  using ((select public.dc_is_team_profile()) and task_id in (select id from public.dc_tasks));

-- dc_task_saved_views
create policy "Only own organisation" on public.dc_task_saved_views as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Team read own and shared task views" on public.dc_task_saved_views for select to authenticated
  using ((select public.dc_permission('tasks', 'read')) is not null and (team_member_id = (select public.dc_current_team_member_id()) or shared));
create policy "Team create own task views" on public.dc_task_saved_views for insert to authenticated
  with check ((select public.dc_permission('tasks', 'read')) is not null and team_member_id = (select public.dc_current_team_member_id()));
create policy "Delete own and shared task views" on public.dc_task_saved_views for delete to authenticated
  using ((select public.dc_permission('tasks', 'read')) is not null
    and (team_member_id = (select public.dc_current_team_member_id())
      or (shared and (select public.dc_permission('tasks', 'update')) = 'all')));

-- dc_team_todos
create policy "Team manage own todos" on public.dc_team_todos for all to authenticated
  using (team_member_id = (select public.dc_current_team_member_id()));

-- dc_leads
create policy "Only own organisation" on public.dc_leads as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
-- The last line lets a person with only their own leads give one away: the row they had when they began still counts
create policy "Team read leads" on public.dc_leads for select to authenticated
  using ((deleted_at is null or (select public.dc_permission('leads', 'delete')) = 'all'
      or ((select public.dc_permission('leads', 'delete')) = 'own' and owner_id = (select public.dc_current_team_member_id())))
    and ((select public.dc_permission('leads', 'read')) = 'all'
      or ((select public.dc_permission('leads', 'read')) = 'own' and (owner_id = (select public.dc_current_team_member_id()) or owner_id is null
        or id in (select public.dc_my_lead_ids())))));
create policy "Team create leads" on public.dc_leads for insert to authenticated
  with check ((select public.dc_permission('leads', 'import')) is not null
    or ((select public.dc_permission('leads', 'create')) is not null
      and (owner_id = (select public.dc_current_team_member_id()) or (select public.dc_permission('leads', 'assign')) is not null)));
-- A trigger checks what changes: the owner, the delete mark or the rest (file 2)
create policy "Team update leads" on public.dc_leads for update to authenticated
  using (((select public.dc_permission('leads', 'read')) = 'all' or owner_id = (select public.dc_current_team_member_id()) or owner_id is null)
    and ((deleted_at is null and ((select public.dc_permission('leads', 'update')) = 'all'
        or ((select public.dc_permission('leads', 'update')) = 'own' and owner_id = (select public.dc_current_team_member_id()))))
      or (select public.dc_permission('leads', 'delete')) = 'all'
      or ((select public.dc_permission('leads', 'delete')) = 'own' and owner_id = (select public.dc_current_team_member_id()))))
  with check ((select public.dc_permission('leads', 'read')) is not null);
create policy "Admins hard delete leads" on public.dc_leads for delete to authenticated
  using ((select public.dc_is_admin()));

-- dc_lead_notes
create policy "Team read lead notes" on public.dc_lead_notes for select to authenticated
  using (lead_id in (select id from public.dc_leads));
create policy "Team add lead notes" on public.dc_lead_notes for insert to authenticated
  with check (public.dc_crm_can_edit_lead(lead_id));
create policy "Team edit own lead notes" on public.dc_lead_notes for update to authenticated
  using (public.dc_crm_can_view_lead(lead_id)
    and (author_id = (select public.dc_current_team_member_id()) or (select public.dc_permission('leads', 'delete')) = 'all'))
  with check (public.dc_crm_can_view_lead(lead_id));
create policy "Team delete own lead notes" on public.dc_lead_notes for delete to authenticated
  using (public.dc_crm_can_view_lead(lead_id)
    and (author_id = (select public.dc_current_team_member_id()) or (select public.dc_permission('leads', 'delete')) = 'all'));

-- dc_lead_follow_ups
create policy "Team read lead follow ups" on public.dc_lead_follow_ups for select to authenticated
  using (lead_id in (select id from public.dc_leads));
create policy "Team add lead follow ups" on public.dc_lead_follow_ups for insert to authenticated
  with check (public.dc_crm_can_edit_lead(lead_id));
create policy "Team change lead follow ups" on public.dc_lead_follow_ups for update to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));
create policy "Team remove lead follow ups" on public.dc_lead_follow_ups for delete to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));

-- dc_lead_tasks
create policy "Team read lead tasks" on public.dc_lead_tasks for select to authenticated
  using (lead_id in (select id from public.dc_leads));
create policy "Team add lead tasks" on public.dc_lead_tasks for insert to authenticated
  with check (public.dc_crm_can_edit_lead(lead_id));
create policy "Team change lead tasks" on public.dc_lead_tasks for update to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));
create policy "Team remove lead tasks" on public.dc_lead_tasks for delete to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));

-- dc_lead_meetings
create policy "Team read lead meetings" on public.dc_lead_meetings for select to authenticated
  using (lead_id in (select id from public.dc_leads));
create policy "Team add lead meetings" on public.dc_lead_meetings for insert to authenticated
  with check (public.dc_crm_can_edit_lead(lead_id));
create policy "Team change lead meetings" on public.dc_lead_meetings for update to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));
create policy "Team remove lead meetings" on public.dc_lead_meetings for delete to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));

-- dc_lead_calls
create policy "Team read lead calls" on public.dc_lead_calls for select to authenticated
  using (lead_id in (select id from public.dc_leads));
create policy "Team add lead calls" on public.dc_lead_calls for insert to authenticated
  with check (public.dc_crm_can_edit_lead(lead_id));
create policy "Team change lead calls" on public.dc_lead_calls for update to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));
create policy "Team remove lead calls" on public.dc_lead_calls for delete to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));

-- dc_lead_stage_history
create policy "Team read stage history" on public.dc_lead_stage_history for select to authenticated
  using (lead_id in (select id from public.dc_leads));

-- dc_lead_stars. Taking a star away works also when the person may not see the lead any more
create policy "Team manage own lead stars" on public.dc_lead_stars for all to authenticated
  using (team_member_id = (select public.dc_current_team_member_id()))
  with check (team_member_id = (select public.dc_current_team_member_id()) and public.dc_crm_can_view_lead(lead_id));

-- dc_assignment_rules
create policy "Only own organisation" on public.dc_assignment_rules as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Team read assignment rules" on public.dc_assignment_rules for select to authenticated
  using ((select public.dc_permission('crmSettings', 'read')) is not null);
create policy "Team change assignment rules" on public.dc_assignment_rules for all to authenticated
  using ((select public.dc_permission('crmSettings', 'update')) is not null);

-- dc_crm_picklists
create policy "Only own organisation" on public.dc_crm_picklists as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Team read crm picklists" on public.dc_crm_picklists for select to authenticated
  using ((select public.dc_is_team_profile()));
create policy "Team change crm picklists" on public.dc_crm_picklists for all to authenticated
  using ((select public.dc_permission('crmSettings', 'update')) is not null);

-- dc_crm_settings
create policy "Only own organisation" on public.dc_crm_settings as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Team read crm settings" on public.dc_crm_settings for select to authenticated
  using ((select public.dc_is_team_profile()));
create policy "Team update crm settings" on public.dc_crm_settings for update to authenticated
  using ((select public.dc_permission('crmSettings', 'update')) is not null);

-- dc_crm_saved_views
create policy "Users manage own saved views" on public.dc_crm_saved_views for all to authenticated
  using (team_member_id = (select public.dc_current_team_member_id()));

-- dc_crm_user_preferences
create policy "Users manage own crm preferences" on public.dc_crm_user_preferences for all to authenticated
  using (team_member_id = (select public.dc_current_team_member_id()));

-- dc_growth_ad_accounts
create policy "Only own organisation" on public.dc_growth_ad_accounts as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Growth ad accounts client read" on public.dc_growth_ad_accounts for select to authenticated
  using (client_id = (select public.dc_current_profile_client_id()));
create policy "Growth ad accounts team read" on public.dc_growth_ad_accounts for select to authenticated
  using ((select public.dc_permission('results', 'read')) is not null);
create policy "Growth ad accounts team connect" on public.dc_growth_ad_accounts for all to authenticated
  using ((select public.dc_permission('results', 'create')) is not null);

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
    and (status = 'pending' or (select public.dc_permission('results', 'update')) is not null));
create policy "Team decide on benchmarks" on public.dc_growth_benchmarks for update to authenticated
  using ((select public.dc_permission('results', 'update')) is not null
    and ad_account_id in (select id from public.dc_growth_ad_accounts));

-- dc_growth_organic_accounts
create policy "Only own organisation" on public.dc_growth_organic_accounts as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Growth organic accounts client read" on public.dc_growth_organic_accounts for select to authenticated
  using (client_id = (select public.dc_current_profile_client_id()));
create policy "Growth organic accounts team read" on public.dc_growth_organic_accounts for select to authenticated
  using ((select public.dc_permission('results', 'read')) is not null);
create policy "Growth organic accounts team connect" on public.dc_growth_organic_accounts for all to authenticated
  using ((select public.dc_permission('results', 'create')) is not null);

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
  using (recipient_id = (select public.dc_current_team_member_id())
    and case
      when task_id is not null then task_id in (select id from public.dc_tasks)
      when lead_id is not null then lead_id in (select id from public.dc_leads)
      when production_plan_id is not null then production_plan_id in (select id from public.dc_production_plans)
      when shoot_booking_id is not null then (select public.dc_permission('shoots', 'read')) is not null
      else (select public.dc_permission('leads', 'read')) is not null
    end);
create policy "Team mark own notifications as read" on public.dc_notifications for update to authenticated
  using (recipient_id = (select public.dc_current_team_member_id()));
create policy "Clients read own notifications" on public.dc_notifications for select to authenticated
  using (recipient_client_id = (select public.dc_current_profile_client_id())
    and case
      when task_id is not null then task_id in (select id from public.dc_tasks)
      when production_plan_id is not null then production_plan_id in (select id from public.dc_production_plans)
      else shoot_booking_id in (select id from public.dc_shoot_bookings)
    end);
create policy "Clients mark own notifications as read" on public.dc_notifications for update to authenticated
  using (recipient_client_id = (select public.dc_current_profile_client_id()));

-- dc_audit_log
create policy "Only own organisation" on public.dc_audit_log as restrictive for all to authenticated
  using (organisation_id = (select public.dc_current_organisation_id()));
create policy "Team read audit log" on public.dc_audit_log for select to authenticated
  using ((select public.dc_permission('auditLog', 'read')) is not null
    or (entity_type = 'lead' and public.dc_crm_can_view_lead(entity_id))
    or (entity_type = 'client' and ((select public.dc_permission('clients', 'read')) = 'all' or (select public.dc_permission('leads', 'read')) = 'all'
      or ((select public.dc_permission('clients', 'read')) = 'own' and entity_id in (select id from public.dc_clients)))));
create policy "Team insert own audit rows" on public.dc_audit_log for insert to authenticated
  with check ((select public.dc_permission('leads', 'read')) is not null
    and actor_id = (select public.dc_current_team_member_id())
    and entity_type in ('lead_import', 'lead_export', 'lead_bulk'));

-- storage.objects: the files themselves. Nothing here lets anyone replace the file of a task.
-- The row in dc_task_files comes first, so its rules also decide who may read and upload the file
create policy "Read task files" on storage.objects for select to authenticated
  using (bucket_id = 'task-files' and (
    name in (select (select public.dc_current_organisation_id()) || '/' || f.id from public.dc_task_files f)
    or name in (select public.dc_leftover_task_files())));
create policy "Upload own task files" on storage.objects for insert to authenticated
  with check (bucket_id = 'task-files'
    and name in (select (select public.dc_current_organisation_id()) || '/' || f.id from public.dc_task_files f
      where f.author_team_member_id = (select public.dc_current_team_member_id())
        or f.author_client_id = (select public.dc_current_profile_client_id())));
create policy "Remove leftover task files" on storage.objects for delete to authenticated
  using (bucket_id = 'task-files' and name in (select public.dc_leftover_task_files()));
-- The logo is named after its organisation. Replacing it needs all four rights
create policy "Admins manage the logo of their organisation" on storage.objects for all to authenticated
  using (bucket_id = 'organisation-logos' and (select public.dc_is_admin())
    and name = (select public.dc_current_organisation_id())::text);

-- The policies above decide per row. This lets a signed-in person reach the tables at all
grant select, insert, update, delete on
  public.dc_roles,
  public.dc_team_members,
  public.dc_clients,
  public.dc_sm_projects,
  public.dc_sm_project_team_members,
  public.dc_dev_projects,
  public.dc_dev_project_team_members,
  public.dc_other_projects,
  public.dc_other_project_team_members,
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
  public.dc_task_files,
  public.dc_task_comment_reads,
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
  public.dc_lead_stars,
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
  public.dc_audit_log
to authenticated;
-- Only triggers and the morning job write notifications. A person can change nothing but the time they read one
revoke all on public.dc_notifications from anon, authenticated;
grant select, update (read_at) on public.dc_notifications to authenticated;
-- Triggers write the profiles. No login may, because the mark of the owner of the app stands there
revoke all on public.dc_profiles from anon, authenticated;
grant select on public.dc_profiles to authenticated;
-- Admins change the details of their organisation, never its task numbers or if it is paused
revoke all on public.dc_organisations, public.dc_organisation_keys from anon, authenticated;
grant select, update (organisation_name, email, phone, whatsapp, address, working_hours, logo_url)
  on public.dc_organisations to authenticated;
grant select, insert, update, delete on public.dc_organisation_keys to authenticated;

-- Which functions may be called from outside. Without this, everyone could call every function

revoke execute on function
  public.dc_can_edit_task_checklist,
  public.dc_can_manage_task_people,
  public.dc_can_see_task,
  public.dc_check_email_is_free,
  public.dc_check_open_items,
  public.dc_check_post_project,
  public.dc_check_same_organisation,
  public.dc_client_can_access_task,
  public.dc_client_project_ids,
  public.dc_clients_audit,
  public.dc_convert_lead_to_client,
  public.dc_create_organisation,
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
  public.dc_crm_reaches_lead,
  public.dc_current_organisation_id,
  public.dc_current_profile_client_id,
  public.dc_current_team_member_id,
  public.dc_delete_organisation,
  public.dc_delete_organisation_files,
  public.dc_fetch_admins,
  public.dc_fetch_organisations,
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
  public.dc_has_app_owner,
  public.dc_inherit_task_project,
  public.dc_intake_form,
  public.dc_is_admin,
  public.dc_is_app_owner,
  public.dc_is_linked_to_task,
  public.dc_is_organisation_paused,
  public.dc_is_task_assignee,
  public.dc_is_team_profile,
  public.dc_keep_one_admin,
  public.dc_lead_activity_after_write,
  public.dc_lead_activity_before_write,
  public.dc_lead_follow_ups_before_write,
  public.dc_lead_follow_ups_sync_lead,
  public.dc_leads_after_write,
  public.dc_leads_before_write,
  public.dc_leftover_task_files,
  public.dc_link_profile_by_email,
  public.dc_log_task_field_changes,
  public.dc_manages_task_project,
  public.dc_meeting_starts_at,
  public.dc_member_permission,
  public.dc_move_child_tasks,
  public.dc_my_client_ids,
  public.dc_my_lead_ids,
  public.dc_my_linked_task_ids,
  public.dc_my_parent_task_ids,
  public.dc_my_plan_ids,
  public.dc_my_project_ids,
  public.dc_my_work_project_ids,
  public.dc_notify_assignee,
  public.dc_notify_changes_requested,
  public.dc_notify_client_approval,
  public.dc_notify_comment,
  public.dc_notify_due_tasks,
  public.dc_notify_lead_owners,
  public.dc_notify_plan_approvals,
  public.dc_notify_plan_member,
  public.dc_notify_plan_role,
  public.dc_notify_shoot,
  public.dc_notify_task_status,
  public.dc_organisation_to_delete,
  public.dc_permission,
  public.dc_set_created_by,
  public.dc_set_organisation_active,
  public.dc_set_task_completed_at,
  public.dc_set_task_key,
  public.submit_website_lead,
  public.dc_task_add_dependency,
  public.dc_task_bulk,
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
  public.dc_client_project_ids,
  public.dc_convert_lead_to_client,
  public.dc_create_organisation,
  public.dc_crm_bulk_update_leads,
  public.dc_crm_can_edit_lead,
  public.dc_crm_can_view_lead,
  public.dc_crm_fallback_owner,
  public.dc_crm_find_duplicates,
  public.dc_crm_follow_up_due_at,
  public.dc_crm_merge_leads,
  public.dc_crm_phone_digits,
  public.dc_crm_pick_owner,
  public.dc_crm_reaches_lead,
  public.dc_current_organisation_id,
  public.dc_current_profile_client_id,
  public.dc_current_team_member_id,
  public.dc_delete_organisation,
  public.dc_delete_organisation_files,
  public.dc_fetch_admins,
  public.dc_fetch_organisations,
  public.dc_fetch_shared_production_plan,
  public.dc_fetch_shared_project,
  public.dc_fetch_shoot_busy_slots,
  public.dc_is_admin,
  public.dc_is_linked_to_task,
  public.dc_is_organisation_paused,
  public.dc_is_task_assignee,
  public.dc_is_team_profile,
  public.dc_leftover_task_files,
  public.dc_link_profile_by_email,
  public.dc_manages_task_project,
  public.dc_meeting_starts_at,
  public.dc_my_client_ids,
  public.dc_my_lead_ids,
  public.dc_my_linked_task_ids,
  public.dc_my_parent_task_ids,
  public.dc_my_plan_ids,
  public.dc_my_project_ids,
  public.dc_my_work_project_ids,
  public.dc_permission,
  public.dc_set_organisation_active,
  public.submit_website_lead,
  public.dc_task_add_dependency,
  public.dc_task_bulk,
  public.dc_task_reschedule,
  public.dc_task_transition,
  public.dc_task_unread_counts,
  public.dc_works_on_task_project
to authenticated;

-- Without a login: the share links, the public form of an organisation and the forms of the website
grant execute on function
  public.dc_fetch_shared_project,
  public.dc_fetch_shared_production_plan,
  public.dc_intake_form,
  public.submit_website_lead
to anon;

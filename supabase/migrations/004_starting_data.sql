-- 4 of 4: what an empty app needs before the first person signs in.

-- The roles to begin with. Admins can change all of them but Admin in the app, so they are added only when there are none
insert into public.dc_roles (name, is_admin, permissions)
select name, is_admin, permissions::jsonb
from (values
  ('Admin', true, '{}'),
  ('Manager', false, '{
    "dashboard": {"read": "all"},
    "tasks": {"read": "all", "create": "all", "update": "all", "delete": "all"},
    "posts": {"read": "own", "create": "all", "update": "all", "delete": "all", "approve": "all"},
    "productionPlans": {"read": "own", "contents": "all", "approve": "all"},
    "shoots": {"read": "all", "update": "all", "delete": "all"},
    "clients": {"read": "all", "create": "all", "update": "all", "delete": "all"},
    "projects": {"read": "own", "create": "all", "update": "all", "delete": "all", "socials": "all"},
    "results": {"read": "all", "create": "all", "update": "all"},
    "reports": {"read": "all"}
  }'),
  ('SM Executive', false, '{
    "dashboard": {"read": "all"},
    "tasks": {"read": "own", "create": "all", "update": "own", "delete": "own"},
    "posts": {"read": "own", "create": "all", "update": "all", "delete": "all"},
    "productionPlans": {"read": "own", "contents": "all"},
    "shoots": {"read": "all"},
    "projects": {"read": "own", "socials": "all"},
    "results": {"read": "all", "create": "all"},
    "reports": {"read": "all"}
  }'),
  ('Editor/Designer', false, '{
    "dashboard": {"read": "all"},
    "tasks": {"read": "own", "create": "all", "update": "own", "delete": "own"},
    "posts": {"read": "own"},
    "productionPlans": {"read": "own", "contents": "all"},
    "shoots": {"read": "all"},
    "projects": {"read": "own"},
    "results": {"read": "all", "create": "all"},
    "reports": {"read": "all"}
  }'),
  ('Sales Manager', false, '{
    "tasks": {"read": "own", "create": "all", "update": "own", "delete": "own"},
    "leads": {"read": "all", "create": "all", "update": "all", "assign": "all", "import": "all"},
    "crmSettings": {"read": "all"}
  }'),
  ('Sales Executive', false, '{
    "tasks": {"read": "own", "create": "all", "update": "own", "delete": "own"},
    "leads": {"read": "own", "create": "all", "update": "own"}
  }')
) as first_role (name, is_admin, permissions)
where not exists (select 1 from public.dc_roles);

-- The one row with the settings of the CRM
insert into public.dc_crm_settings (id) values (true) on conflict (id) do nothing;

-- The choices in the lead form. Admins can change them in the app
insert into public.dc_crm_picklists (type, key, label, sort_order, category) values
  ('source', 'meta_ads', 'Meta Ads', 1, 'inbound'),
  ('source', 'google_ads', 'Google Ads', 2, 'inbound'),
  ('source', 'instagram_dm', 'Instagram DM', 3, 'inbound'),
  ('source', 'website_form', 'Website form', 4, 'inbound'),
  ('source', 'referral', 'Referral', 5, 'referral'),
  ('source', 'cold_call', 'Cold call', 6, 'outbound'),
  ('source', 'event', 'Event', 7, 'outbound'),
  ('source', 'other', 'Other', 8, 'inbound'),
  ('service', 'smm', 'SMM', 1, null),
  ('service', 'paid_ads', 'Paid Ads', 2, null),
  ('service', 'content', 'Content', 3, null),
  ('service', 'branding', 'Branding', 4, null),
  ('service', 'website', 'Website', 5, null),
  ('service', 'seo', 'SEO', 6, null),
  ('industry', 'healthcare', 'Healthcare', 1, null),
  ('industry', 'restaurants', 'Restaurants', 2, null),
  ('industry', 'salons', 'Salons & Beauty', 3, null),
  ('industry', 'real_estate', 'Real Estate', 4, null),
  ('industry', 'education', 'Education', 5, null),
  ('industry', 'retail', 'Retail', 6, null),
  ('industry', 'fitness', 'Fitness', 7, null),
  ('industry', 'technology', 'Technology', 8, null),
  ('industry', 'other', 'Other', 9, null),
  ('city', 'hyderabad', 'Hyderabad', 1, null),
  ('city', 'secunderabad', 'Secunderabad', 2, null),
  ('city', 'bangalore', 'Bangalore', 3, null),
  ('lost_reason', 'budget', 'Budget', 1, 'lost'),
  ('lost_reason', 'no_response', 'No response', 2, 'lost'),
  ('lost_reason', 'chose_competitor', 'Chose competitor', 3, 'lost'),
  ('lost_reason', 'not_a_fit', 'Not a fit', 4, 'junk'),
  ('lost_reason', 'timing', 'Timing', 5, 'lost'),
  ('lost_reason', 'duplicate', 'Duplicate', 6, 'junk'),
  ('lost_reason', 'spam_junk', 'Spam/Junk', 7, 'junk'),
  ('lost_reason', 'other', 'Other', 8, 'both'),
  ('source', 'linkedin', 'LinkedIn', 9, 'inbound'),
  ('source', 'whatsapp', 'WhatsApp', 10, 'inbound'),
  ('source', 'phone_call', 'Phone call', 11, 'inbound'),
  ('source', 'email', 'Email', 12, 'inbound'),
  ('source', 'google_business_profile', 'Google Business Profile', 13, 'inbound'),
  ('source', 'directory', 'Marketplace / directory', 14, 'inbound'),
  ('source', 'existing_client', 'Existing client', 15, 'referral'),
  ('lost_reason', 'chose_freelancer', 'Chose a freelancer', 9, 'lost'),
  ('lost_reason', 'moved_in_house', 'Moved in-house', 10, 'lost'),
  ('lost_reason', 'price_too_high', 'Price too high', 11, 'lost'),
  ('lost_reason', 'not_a_service', 'Not a service we offer', 12, 'junk'),
  ('lost_reason', 'wrong_location', 'Wrong location or market', 13, 'junk'),
  ('lost_reason', 'not_real_requirement', 'Not a real requirement', 14, 'junk')
on conflict (type, key) do nothing;

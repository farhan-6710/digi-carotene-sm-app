-- 4 of 4: what an empty app needs before the first person signs in.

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

-- Where the files of the tasks are stored: private, at most 50 MB per file
insert into storage.buckets (id, name, public, file_size_limit)
values ('task-attachments', 'task-attachments', false, 52428800)
on conflict (id) do nothing;

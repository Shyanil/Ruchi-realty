-- Run in the Supabase SQL Editor after creating rrhl_hr@ruchirealty.com
-- in Authentication > Users. Choose the password there and confirm the email.
-- Deploy the updated website together with this migration: CV URLs will be private.
begin;

-- Extend the existing profile role check while preserving its other allowed roles.
do $$
declare
  role_check record;
begin
  if not exists (select 1 from auth.users where lower(email) = 'rrhl_hr@ruchirealty.com') then
    raise exception 'Create rrhl_hr@ruchirealty.com in Authentication > Users first.';
  end if;
  for role_check in
    select conname, pg_get_expr(conbin, conrelid) as expression
    from pg_constraint
    where conrelid = 'public.profiles'::regclass and contype = 'c'
      and conkey = array[(select attnum from pg_attribute where attrelid = 'public.profiles'::regclass and attname = 'role')]
  loop
    if position('''hr''' in role_check.expression) = 0 then
      execute format('alter table public.profiles drop constraint %I', role_check.conname);
      execute format('alter table public.profiles add constraint %I check ((%s) or role = ''hr'')', role_check.conname, role_check.expression);
    end if;
  end loop;
end $$;

insert into public.profiles (id, email, role)
select id, email, 'hr' from auth.users where lower(email) = 'rrhl_hr@ruchirealty.com'
on conflict (id) do update set email = excluded.email, role = 'hr';

create or replace function public.is_hr()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'hr');
$$;

create or replace function public.can_manage_careers()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'hr'));
$$;

-- Allow profile lookup at sign-in; prevent privilege escalation by staff accounts.
alter table public.profiles enable row level security;
drop policy if exists "Staff read own profile" on public.profiles;
create policy "Staff read own profile" on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists "HR only reads own profile" on public.profiles;
create policy "HR only reads own profile" on public.profiles as restrictive for select to authenticated
using (not public.is_hr() or id = auth.uid());
drop policy if exists "Only admins insert profiles" on public.profiles;
create policy "Only admins insert profiles" on public.profiles as restrictive for insert to authenticated with check (public.is_admin());
drop policy if exists "Only admins update profiles" on public.profiles;
create policy "Only admins update profiles" on public.profiles as restrictive for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Only admins delete profiles" on public.profiles;
create policy "Only admins delete profiles" on public.profiles as restrictive for delete to authenticated using (public.is_admin());

-- Deny HR access to unrelated tables even where legacy policies permit all authenticated users.
-- Public website requests continue using the anonymous key and existing public policies.
do $$
declare
  item record;
begin
  if exists (
    select 1 from pg_tables where schemaname = 'public' and not rowsecurity
      and tablename in ('projects', 'project_subpages', 'leads', 'blogs', 'blog_comments', 'site_settings', 'team_members', 'media_assets', 'media_gallery_items', 'media_events_awards', 'media_press_releases')
  ) then
    raise exception 'Enable the existing RLS policies on all website admin tables before assigning HR access.';
  end if;
  for item in select schemaname, tablename from pg_tables
    where schemaname = 'public' and rowsecurity
      and tablename not in ('profiles', 'career_jobs', 'career_applications', 'career_culture')
  loop
    execute format('drop policy if exists "Exclude HR from non-career data" on %I.%I', item.schemaname, item.tablename);
    execute format('create policy "Exclude HR from non-career data" on %I.%I as restrictive for all to authenticated using (not public.is_hr()) with check (not public.is_hr())', item.schemaname, item.tablename);
  end loop;
end $$;

alter table public.career_jobs enable row level security;
alter table public.career_applications enable row level security;
grant select on public.career_jobs to anon;
grant select, insert, update, delete on public.career_jobs to authenticated;
grant insert on public.career_applications to anon;
grant select, update on public.career_applications to authenticated;

drop policy if exists "Website reads active jobs" on public.career_jobs;
create policy "Website reads active jobs" on public.career_jobs for select to public using (is_active = true);
drop policy if exists "Only active jobs public" on public.career_jobs;
create policy "Only active jobs public" on public.career_jobs as restrictive for select to public
using (is_active = true or public.can_manage_careers());
drop policy if exists "Recruitment staff manage jobs" on public.career_jobs;
create policy "Recruitment staff manage jobs" on public.career_jobs for all to authenticated
using (public.can_manage_careers()) with check (public.can_manage_careers());
drop policy if exists "Restrict job inserts" on public.career_jobs;
create policy "Restrict job inserts" on public.career_jobs as restrictive for insert to public with check (public.can_manage_careers());
drop policy if exists "Restrict job updates" on public.career_jobs;
create policy "Restrict job updates" on public.career_jobs as restrictive for update to public using (public.can_manage_careers()) with check (public.can_manage_careers());
drop policy if exists "Restrict job deletes" on public.career_jobs;
create policy "Restrict job deletes" on public.career_jobs as restrictive for delete to public using (public.can_manage_careers());

drop policy if exists "Website submits applications" on public.career_applications;
create policy "Website submits applications" on public.career_applications for insert to public with check (status = 'new');
drop policy if exists "New applications only" on public.career_applications;
create policy "New applications only" on public.career_applications as restrictive for insert to public with check (status = 'new' or public.can_manage_careers());
drop policy if exists "Recruitment staff read applications" on public.career_applications;
create policy "Recruitment staff read applications" on public.career_applications for select to authenticated using (public.can_manage_careers());
drop policy if exists "Applications are private" on public.career_applications;
create policy "Applications are private" on public.career_applications as restrictive for select to public using (public.can_manage_careers());
drop policy if exists "Recruitment staff update applications" on public.career_applications;
create policy "Recruitment staff update applications" on public.career_applications for update to authenticated using (public.can_manage_careers()) with check (public.can_manage_careers());
drop policy if exists "Restrict application updates" on public.career_applications;
create policy "Restrict application updates" on public.career_applications as restrictive for update to public using (public.can_manage_careers()) with check (public.can_manage_careers());
drop policy if exists "Only admins delete applications" on public.career_applications;
create policy "Only admins delete applications" on public.career_applications as restrictive for delete to public using (public.is_admin());

-- On initial setup, preserve the five existing website listings if the database has no jobs.
-- Subsequent migrations respect HR's decisions to close or delete all listings.
do $seed$
begin
  if to_regclass('public.career_culture') is null and not exists (select 1 from public.career_jobs) then
    insert into public.career_jobs (slug, title, dept, type, "desc", dropdown_val, overview, responsibilities, requirements, is_active, sort_order)
    select slug, title, dept, type, "desc", dropdown_val, overview, responsibilities, requirements, is_active, sort_order
    from jsonb_populate_recordset(null::public.career_jobs, $jobs$
[
  {
    "slug": "technical-head",
    "title": "Technical Head",
    "dept": "Civil Engineering",
    "type": "Full-time",
    "desc": "Lead civil engineering execution, site coordination, construction quality, and project delivery.",
    "overview": "We are looking for an experienced Technical Head to lead our civil engineering division. You will supervise project execution, quality control, site coordination, and structural compliance across our active construction sites.",
    "responsibilities": [
      "Supervise construction milestones, contractor execution, and material delivery schedules.",
      "Review structural designs, blueprints, and ensure high engineering standards are met.",
      "Perform regular site quality audits and safety checks.",
      "Coordinate with architects, structural consultants, and government inspectors.",
      "Manage engineering budget and resolve technical challenges on-site."
    ],
    "requirements": [
      "Bachelor's or Master's degree in Civil Engineering.",
      "10+ years of hands-on experience in real estate project construction.",
      "Strong leadership, structural blueprint interpretation, and project management skills.",
      "Experience with high-rise structures is highly preferred."
    ],
    "dropdown_val": "Technical Head - Civil Engineering",
    "is_active": true,
    "sort_order": 0
  },
  {
    "slug": "telecaller",
    "title": "Telecaller",
    "dept": "Customer Support",
    "type": "Full-time",
    "desc": "Handle customer calls, project enquiries, follow-ups, site visit coordination, and support the sales team.",
    "overview": "Join our customer relationship team to handle incoming project enquiries, follow-ups, and coordinate customer site visits. You are the first point of contact for our potential homebuyers.",
    "responsibilities": [
      "Handle customer enquiries received through digital campaigns and website forms.",
      "Explain project configurations, pricing, and locations clearly.",
      "Coordinate with the sales team to schedule site viewings.",
      "Maintain customer status records in CRM software.",
      "Follow up with leads politely to assist in their purchase journey."
    ],
    "requirements": [
      "Excellent verbal communication skills in English and Hindi (Bengali is a plus).",
      "1-3 years of telecalling or customer relationship experience.",
      "Basic computer skills and familiarity with CRM tools.",
      "Polite, patient, and customer-centric attitude."
    ],
    "dropdown_val": "Telecaller - Customer Support",
    "is_active": true,
    "sort_order": 1
  },
  {
    "slug": "sales-manager",
    "title": "Sales Manager",
    "dept": "Sales",
    "type": "Full-time",
    "desc": "Lead sales conversations, manage client relationships, coordinate site visits, and support business growth.",
    "overview": "Lead our sales efforts by conducting site presentations, negotiating terms, and guiding homebuyers through booking procedures.",
    "responsibilities": [
      "Conduct premium face-to-face site presentations and guide prospective buyers.",
      "Negotiate pricing terms within company guidelines to close sales.",
      "Build and maintain long-term relationships with real estate brokers.",
      "Coordinate with the billing and CRM teams for booking documentation.",
      "Meet monthly and quarterly sales targets."
    ],
    "requirements": [
      "MBA in Marketing or equivalent degree.",
      "5+ years of experience in residential/commercial real estate sales.",
      "Strong negotiation, communication, and relationship-building skills.",
      "Proven track record of high-ticket real estate closures."
    ],
    "dropdown_val": "Sales Manager - Sales",
    "is_active": true,
    "sort_order": 2
  },
  {
    "slug": "sales-executive",
    "title": "Sales Executive",
    "dept": "Sales",
    "type": "Full-time",
    "desc": "Assist customers with property enquiries, explain project details, follow up with leads, and support conversions.",
    "overview": "Assist homebuyers during site visits, provide project information, and support Sales Managers in closing bookings.",
    "responsibilities": [
      "Welcome walk-in clients and explain housing layout specifications.",
      "Accompany buyers during physical site viewings.",
      "Follow up with prospective leads via calls and emails.",
      "Assist in organizing customer property booking files.",
      "Support marketing activities and broker meets."
    ],
    "requirements": [
      "Bachelor's degree in any field.",
      "1-3 years of experience in real estate sales or customer service.",
      "High energy, excellent communication, and client presentation skills.",
      "Enthusiastic about real estate and customer interaction."
    ],
    "dropdown_val": "Sales Executive - Sales",
    "is_active": true,
    "sort_order": 3
  },
  {
    "slug": "open-application",
    "title": "Open Application",
    "dept": "Other",
    "type": "Future Opportunity",
    "desc": "Send your profile for future opportunities across engineering, sales, CRM, operations, and administration.",
    "overview": "Don't see an open role that matches your profile? Submit your resume here. We are always looking for talented individuals across project planning, operations, design, finance, and CRM.",
    "responsibilities": [
      "Collaborate with different departments depending on matching profiles.",
      "Participate in training sessions and take ownership of tasks.",
      "Bring fresh ideas and digital capabilities to Ruchi Realty."
    ],
    "requirements": [
      "Passion for real estate development and urban planning.",
      "Relevant educational qualifications depending on the department.",
      "Highly self-motivated and team-oriented."
    ],
    "dropdown_val": "Open Application - Other",
    "is_active": true,
    "sort_order": 4
  }
]
$jobs$::jsonb);
  end if;
end $seed$;

-- Editable public Careers Work Culture section (existing site copy is the fallback).
create table if not exists public.career_culture (
  id integer primary key default 1 check (id = 1),
  heading text not null,
  description text not null,
  quote text not null default '',
  image_url text not null default '/uploads/careers_culture.webp'
);
alter table public.career_culture enable row level security;
grant select on public.career_culture to anon, authenticated;
grant insert, update on public.career_culture to authenticated;
drop policy if exists "Public reads culture" on public.career_culture;
create policy "Public reads culture" on public.career_culture for select to public using (true);
drop policy if exists "Recruitment staff manage culture" on public.career_culture;
create policy "Recruitment staff manage culture" on public.career_culture for all to authenticated using (public.can_manage_careers()) with check (public.can_manage_careers());

-- Keep resume objects and candidate information private. Old stored URLs still identify their objects.
insert into storage.buckets (id, name, public) values ('resumes', 'resumes', false)
on conflict (id) do update set public = false;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('career-images', 'career-images', true, 204800, array['image/webp'])
on conflict (id) do update set public = true, file_size_limit = 204800, allowed_mime_types = array['image/webp'];

drop policy if exists "Allow career resume uploads" on storage.objects;
create policy "Allow career resume uploads" on storage.objects for insert to public
with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = 'careers');
drop policy if exists "Recruitment staff read resumes" on storage.objects;
create policy "Recruitment staff read resumes" on storage.objects for select to authenticated
using (bucket_id = 'resumes' and public.can_manage_careers());
drop policy if exists "Resume objects are private" on storage.objects;
create policy "Resume objects are private" on storage.objects as restrictive for select to public
using (bucket_id <> 'resumes' or public.can_manage_careers());
drop policy if exists "Protect resume objects from updates" on storage.objects;
create policy "Protect resume objects from updates" on storage.objects as restrictive for update to public
using (bucket_id <> 'resumes' or public.is_admin()) with check (bucket_id <> 'resumes' or public.is_admin());
drop policy if exists "Protect resume objects from deletes" on storage.objects;
create policy "Protect resume objects from deletes" on storage.objects as restrictive for delete to public
using (bucket_id <> 'resumes' or public.is_admin());
drop policy if exists "Recruitment staff upload culture images" on storage.objects;
create policy "Recruitment staff upload culture images" on storage.objects for insert to authenticated
with check (bucket_id = 'career-images' and public.can_manage_careers());
drop policy if exists "Public reads culture images" on storage.objects;
create policy "Public reads culture images" on storage.objects for select to public using (bucket_id = 'career-images');
drop policy if exists "HR restricted to careers storage" on storage.objects;
create policy "HR restricted to careers storage" on storage.objects as restrictive for all to authenticated
using (not public.is_hr() or bucket_id in ('career-images', 'resumes'))
with check (not public.is_hr() or bucket_id in ('career-images', 'resumes'));

-- HR can use the buckets but cannot alter their access settings.
drop policy if exists "HR cannot create storage buckets" on storage.buckets;
create policy "HR cannot create storage buckets" on storage.buckets as restrictive for insert to authenticated with check (not public.is_hr());
drop policy if exists "HR cannot update storage buckets" on storage.buckets;
create policy "HR cannot update storage buckets" on storage.buckets as restrictive for update to authenticated using (not public.is_hr()) with check (not public.is_hr());
drop policy if exists "HR cannot delete storage buckets" on storage.buckets;
create policy "HR cannot delete storage buckets" on storage.buckets as restrictive for delete to authenticated using (not public.is_hr());

commit;

-- Confirm the role is hr before sharing the HR login credentials.
select email, role from public.profiles where lower(email) = 'rrhl_hr@ruchirealty.com';

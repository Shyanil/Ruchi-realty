-- ============================================================
-- Ruchi Realty: About Page Team Members & Storage Setup
-- Run this in Supabase Dashboard -> SQL Editor
-- ============================================================

begin;

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  slug text not null unique,
  name text not null,
  role text not null,
  image_url text not null default '',
  bio text not null default '',
  full_bio text not null default '',
  is_visible boolean not null default true,
  sort_order integer not null default 0
);

create index if not exists team_members_visible_order_idx
  on public.team_members (is_visible, sort_order, created_at);

create or replace function public.set_team_members_updated_at()
returns trigger language plpgsql security invoker set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists team_members_set_updated_at on public.team_members;
create trigger team_members_set_updated_at
before update on public.team_members
for each row execute function public.set_team_members_updated_at();

alter table public.team_members enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.team_members to anon, authenticated;
grant insert, update, delete on public.team_members to authenticated;

drop policy if exists "Public reads visible team members" on public.team_members;
create policy "Public reads visible team members"
  on public.team_members
  for select to anon, authenticated
  using (is_visible = true or public.is_admin());

drop policy if exists "Admins insert team members" on public.team_members;
create policy "Admins insert team members"
  on public.team_members
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "Admins update team members" on public.team_members;
create policy "Admins update team members"
  on public.team_members
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins delete team members" on public.team_members;
create policy "Admins delete team members"
  on public.team_members
  for delete to authenticated
  using (public.is_admin());

-- Storage bucket for team member portraits
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'team-images',
  'team-images',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png', 'image/gif']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png', 'image/gif'];

drop policy if exists "Public reads team images" on storage.objects;
create policy "Public reads team images"
  on storage.objects
  for select to public
  using (bucket_id = 'team-images');

drop policy if exists "Admins upload team images" on storage.objects;
create policy "Admins upload team images"
  on storage.objects
  for insert to authenticated
  with check (bucket_id = 'team-images' and public.is_admin());

drop policy if exists "Admins update team images" on storage.objects;
create policy "Admins update team images"
  on storage.objects
  for update to authenticated
  using (bucket_id = 'team-images' and public.is_admin())
  with check (bucket_id = 'team-images' and public.is_admin());

drop policy if exists "Admins delete team images" on storage.objects;
create policy "Admins delete team images"
  on storage.objects
  for delete to authenticated
  using (bucket_id = 'team-images' and public.is_admin());

-- Seed current About.html#team leadership profiles (safe to rerun)
insert into public.team_members (
  slug, name, role, image_url, bio, full_bio, is_visible, sort_order
) values
(
  'manish-shahra',
  'Mr. Manish Shahra',
  'Managing Director',
  '/uploads/manish-shahra.webp',
  'Industrial Production Engineering graduate with a Master''s in Management from IMS Indore. He brings vast experience across agri-commodities, edible oils, dairy, real estate, wind energy, infrastructure, power, mining, housing development, and international trade.',
  'Mr. Manish Shahra is the Managing Director of Ruchi Realty. He holds a degree in Industrial Production Engineering and a Master''s in Management from IMS Indore. Over the past few decades, he has spearheaded the diversification of the Ruchi Group into real estate, infrastructure, green wind energy, power generation, mining, and international trade. His visionary leadership has driven the company''s expansion into tier-1 and tier-2 Indian cities, establishing Ruchi Realty as a pioneer in quality housing and integrated residential developments.',
  true,
  0
),
(
  'rishabh-mahajan',
  'Mr. Rishabh Mahajan',
  'Executive Director',
  '/uploads/rishabh-mahajan.webp',
  'A Chartered Accountant with deep experience in finance and commercial operations. He has played an instrumental role in the growth of Ruchi Realty and its expansion across multiple locations in India.',
  'Mr. Rishabh Mahajan serves as Executive Director at Ruchi Realty. A qualified Chartered Accountant, he oversees corporate finance, commercial operations, and legal compliance. Mr. Mahajan has been key to establishing robust financial controls and raising capital for various residential and commercial flagships. Under his stewardship, the company has completed projects with tight financial discipline and optimized handovers, building a solid foundation of trust with institutional partners and homeowners alike.',
  true,
  1
),
(
  'sonakshi-shahra',
  'Ms. Sonakshi Shahra',
  'Executive Director',
  '/uploads/sonakshi-shahra.webp',
  'A new-generation real estate leader with a Bachelor''s degree in Real Estate from New York University and a Master''s degree from ISB Hyderabad. She brings global education, strategic thinking, and a strong understanding of modern real estate markets.',
  'Ms. Sonakshi Shahra brings global expertise and new-age strategy to Ruchi Realty. She completed her Bachelor''s degree in Real Estate at New York University (NYU) and earned her Master''s degree from the Indian School of Business (ISB), Hyderabad. At Ruchi Realty, Ms. Shahra leads project strategy, corporate communications, and digital transformation. She is dedicated to bringing architectural innovation, customer-centric software tools, and sustainable building systems to all upcoming residential developments, aligning the brand with global luxury standards.',
  true,
  2
),
(
  'nimishek-ved',
  'Mr. Nimishek Ved',
  'Director',
  '/uploads/nimishek-ved.webp',
  'A Chartered Accountant and all-India rank holder with more than 24 years of experience across infrastructure, dairy, real estate, telecom, mergers and acquisitions, transaction advisory, IBC matters, and business strategy.',
  'Mr. Nimishek Ved is a Director at Ruchi Realty. He is an all-India rank holder Chartered Accountant with a distinguished career of over 24 years. His extensive background spans corporate restructuring, transaction advisory, mergers and acquisitions, telecommunications, and strategic business planning. His legal and strategic insights guide Ruchi Realty''s corporate governance, joint ventures, and long-term land acquisition policies, steering the organization through responsible, risk-managed expansion.',
  true,
  3
),
(
  'niroj-mishra',
  'Mr. Niroj Mishra',
  'Chief Executive Officer',
  '/uploads/niroj-mishra.webp',
  'A certified business assessor and civil engineering professional with around 21 years of experience across business development, construction management, project management, contract management, marketing, sales, safety, quality, and operations.',
  'Mr. Niroj Mishra is the Chief Executive Officer (CEO) of Ruchi Realty. A civil engineering professional and certified business assessor, he holds more than 21 years of experience in real estate and infrastructure development. He leads the operational machinery of the firm, supervising everything from architectural feasibility studies and raw material audits to site safety, contract administration, and sales execution. His disciplined approach ensures that projects meet rigorous quality benchmarks and safety standard protocols.',
  true,
  4
),
(
  'akshay-chandre',
  'Mr. Akshay Chandre',
  'Asst. V.P. Sales, Marketing & CRM',
  '/uploads/akshay-chandre.webp',
  'A real estate professional with over 20 years of expertise in sales, marketing, business strategy, and CRM across residential, commercial, retail, and plotted developments. He has worked with leading brands including Mahindra Lifespaces and Tata Realty.',
  'Mr. Akshay Chandre leads the Sales, Marketing, and Customer Relationship Management (CRM) divisions at Ruchi Realty. With over 20 years of hands-on expertise in the real estate sector, he has previously managed portfolios for prominent developers including Tata Realty and Mahindra Lifespaces. Mr. Chandre focuses on aligning sales strategies with customer expectations and establishing premium post-possession support teams, ensuring that Ruchi Realty''s dedication to buyers is felt long after the keys are delivered.',
  false,
  5
)
on conflict (slug) do nothing;

commit;

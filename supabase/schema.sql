-- =====================================================================
-- Elite Gate — database schema (Supabase / Postgres)
-- Paste this whole file into Supabase → SQL Editor → Run.
-- Safe to run once on a fresh project.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------- PROFILES ----------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  username text unique,
  role text not null default 'fan' check (role in ('fan','staff','organizer')),
  wallet_balance numeric(12,2) not null default 0 check (wallet_balance >= 0),
  lang text not null default 'en',
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare base text;
begin
  base := lower(regexp_replace(split_part(new.email,'@',1),'[^a-zA-Z0-9_]','','g'));
  if base = '' then base := 'user'; end if;
  insert into public.profiles (id, full_name, username)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
          base || '_' || substr(replace(new.id::text,'-',''),1,4));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- EVENTS ------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title_en text not null, title_ar text not null,
  category text not null,                -- music, sports, shows, gaming, camping, podcasts
  starts_at timestamptz not null,
  venue_en text not null, venue_ar text not null,
  lat double precision not null, lng double precision not null,
  description_en text not null default '', description_ar text not null default '',
  image_url text,                        -- optional: organizer upload
  color text not null default '#2181B0', -- poster colour when there is no image
  resale_cap_pct int not null default 10,
  max_per_user int not null default 4,
  created_at timestamptz not null default now()
);

create table public.ticket_types (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name_en text not null, name_ar text not null,
  price numeric(10,2) not null,
  quantity int not null,
  sold int not null default 0,
  gate text not null default 'A'
);

-- ---------- ORDERS & TICKETS --------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid not null references public.events(id),
  total numeric(10,2) not null,
  method text not null,       -- wallet | card | applepay | tabby | tamara  (card methods are simulated)
  created_at timestamptz not null default now()
);

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  code text unique not null default ('EG-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,8))),
  order_id uuid references public.orders(id) on delete set null,
  event_id uuid not null references public.events(id),
  ticket_type_id uuid not null references public.ticket_types(id),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  face_value numeric(10,2) not null,
  status text not null default 'active' check (status in ('active','listed','used','cancelled')),
  secret text not null default encode(extensions.gen_random_bytes(16),'hex'),
  transfer_count int not null default 0,
  scanned_at timestamptz, scanned_gate text,
  created_at timestamptz not null default now()
);

create table public.resale_listings (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  buyer_id uuid references public.profiles(id),
  price numeric(10,2) not null,
  status text not null default 'open' check (status in ('open','sold','cancelled')),
  payout_released boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.wallet_tx (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(12,2) not null,
  kind text not null,         -- topup | purchase | resale_payout | resale_pending | refund | withdraw
  note text not null default '',
  created_at timestamptz not null default now()
);

-- ---------- REVIEWS -----------------------------------------------------
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  tags text[] not null default '{}',
  body text not null default '',
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);

-- ---------- CHATS -------------------------------------------------------
create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  event_id uuid references public.events(id),
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.group_members (
  group_id uuid references public.groups(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  primary key (group_id, user_id)
);
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  kind text not null default 'text',   -- text | ticket
  created_at timestamptz not null default now()
);

-- =====================================================================
-- ROW LEVEL SECURITY — every table locked down, access only via policies
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.ticket_types enable row level security;
alter table public.orders enable row level security;
alter table public.tickets enable row level security;
alter table public.resale_listings enable row level security;
alter table public.wallet_tx enable row level security;
alter table public.reviews enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.messages enable row level security;

create policy "profiles readable by signed-in users" on public.profiles for select to authenticated using (true);
create policy "update own profile" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
-- role and wallet_balance can only change through the functions below
revoke update on public.profiles from authenticated, anon;
grant update (full_name, username, lang) on public.profiles to authenticated;
-- belt and braces: even if grants change later, users can never edit their own role or balance
create or replace function public.protect_profile() returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated','anon') and (new.role is distinct from old.role or new.wallet_balance is distinct from old.wallet_balance) then
    raise exception 'not_allowed';
  end if;
  return new;
end $$;
create trigger protect_profile before update on public.profiles for each row execute function public.protect_profile();

create policy "events are public" on public.events for select using (true);
create policy "ticket types are public" on public.ticket_types for select using (true);
create policy "own orders" on public.orders for select to authenticated using (user_id = auth.uid());
create policy "own tickets" on public.tickets for select to authenticated using (owner_id = auth.uid());
create policy "open listings visible; own listings visible" on public.resale_listings for select to authenticated
  using (status = 'open' or seller_id = auth.uid() or buyer_id = auth.uid());
create policy "own wallet" on public.wallet_tx for select to authenticated using (user_id = auth.uid());
create policy "reviews are public" on public.reviews for select using (true);

create or replace function public.is_member(g uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists(select 1 from group_members where group_id = g and user_id = auth.uid());
$$;
create policy "members see group" on public.groups for select to authenticated using (public.is_member(id));
create policy "members see members" on public.group_members for select to authenticated using (public.is_member(group_id));
create policy "members read messages" on public.messages for select to authenticated using (public.is_member(group_id));
create policy "members send messages" on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and public.is_member(group_id));

-- a public view of listings with event + ticket info (no secrets)
create view public.market as
  select l.id as listing_id, l.price, l.created_at, l.seller_id,
         t.id as ticket_id, t.face_value, tt.name_en as type_en, tt.name_ar as type_ar,
         e.id as event_id, e.title_en, e.title_ar, e.starts_at, e.venue_en, e.venue_ar, e.color, e.image_url, e.resale_cap_pct,
         p.full_name as seller_name
  from resale_listings l
  join tickets t on t.id = l.ticket_id
  join ticket_types tt on tt.id = t.ticket_type_id
  join events e on e.id = t.event_id
  join profiles p on p.id = l.seller_id
  where l.status = 'open';
grant select on public.market to authenticated;

-- =====================================================================
-- BUSINESS LOGIC (runs on the server; the app can't bypass it)
-- =====================================================================

-- Buy tickets. Card / Apple Pay / tabby / tamara are SIMULATED until a payment gateway is connected.
create or replace function public.purchase_tickets(p_type uuid, p_qty int, p_method text)
returns uuid language plpgsql security definer set search_path = public as $$
declare tt ticket_types; ev events; owned int; v_total numeric; v_order uuid; i int;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if p_qty < 1 then raise exception 'bad_quantity'; end if;
  select * into tt from ticket_types where id = p_type for update;
  select * into ev from events where id = tt.event_id;
  if tt.sold + p_qty > tt.quantity then raise exception 'sold_out'; end if;
  select count(*) into owned from tickets where owner_id = auth.uid() and event_id = ev.id and status <> 'cancelled';
  if owned + p_qty > ev.max_per_user then raise exception 'limit_reached'; end if;
  v_total := round(tt.price * p_qty * 1.15, 2);   -- price + 15% service fee
  if p_method = 'wallet' then
    update profiles set wallet_balance = wallet_balance - v_total where id = auth.uid() and wallet_balance >= v_total;
    if not found then raise exception 'insufficient_balance'; end if;
    insert into wallet_tx(user_id, amount, kind, note) values (auth.uid(), -v_total, 'purchase', ev.title_en);
  end if;
  insert into orders(user_id, event_id, total, method) values (auth.uid(), ev.id, v_total, p_method) returning id into v_order;
  for i in 1..p_qty loop
    insert into tickets(order_id, event_id, ticket_type_id, owner_id, face_value) values (v_order, ev.id, tt.id, auth.uid(), tt.price);
  end loop;
  update ticket_types set sold = sold + p_qty where id = tt.id;
  return v_order;
end $$;

-- List a ticket for resale (price capped).
create or replace function public.list_ticket(p_ticket uuid, p_price numeric)
returns uuid language plpgsql security definer set search_path = public as $$
declare t tickets; cap numeric; v uuid;
begin
  select * into t from tickets where id = p_ticket and owner_id = auth.uid() for update;
  if not found or t.status <> 'active' then raise exception 'not_allowed'; end if;
  select t.face_value * (1 + resale_cap_pct/100.0) into cap from events where id = t.event_id;
  if p_price > cap then raise exception 'above_cap'; end if;
  insert into resale_listings(ticket_id, seller_id, price) values (t.id, auth.uid(), p_price) returning id into v;
  update tickets set status = 'listed' where id = t.id;
  return v;
end $$;

create or replace function public.cancel_listing(p_listing uuid)
returns void language plpgsql security definer set search_path = public as $$
declare l resale_listings;
begin
  select * into l from resale_listings where id = p_listing and seller_id = auth.uid() and status = 'open' for update;
  if not found then raise exception 'not_allowed'; end if;
  update resale_listings set status = 'cancelled' where id = l.id;
  update tickets set status = 'active' where id = l.ticket_id;
end $$;

-- Buy a resale ticket: ownership moves, a NEW secret is issued (seller's QR dies).
-- Seller's money is held as "pending" and released when the buyer is scanned at the gate.
create or replace function public.buy_listing(p_listing uuid, p_method text)
returns uuid language plpgsql security definer set search_path = public as $$
declare l resale_listings; t tickets; ev events; owned int;
begin
  select * into l from resale_listings where id = p_listing and status = 'open' for update;
  if not found then raise exception 'not_available'; end if;
  if l.seller_id = auth.uid() then raise exception 'own_listing'; end if;
  select * into t from tickets where id = l.ticket_id;
  select * into ev from events where id = t.event_id;
  select count(*) into owned from tickets where owner_id = auth.uid() and event_id = ev.id and status <> 'cancelled';
  if owned + 1 > ev.max_per_user then raise exception 'limit_reached'; end if;
  if p_method = 'wallet' then
    update profiles set wallet_balance = wallet_balance - l.price where id = auth.uid() and wallet_balance >= l.price;
    if not found then raise exception 'insufficient_balance'; end if;
    insert into wallet_tx(user_id, amount, kind, note) values (auth.uid(), -l.price, 'purchase', 'Resale · ' || ev.title_en);
  end if;
  update tickets set owner_id = auth.uid(), status = 'active',
         secret = encode(extensions.gen_random_bytes(16),'hex') where id = t.id;
  update resale_listings set status = 'sold', buyer_id = auth.uid() where id = l.id;
  insert into wallet_tx(user_id, amount, kind, note) values (l.seller_id, 0, 'resale_pending', 'Pending ' || l.price || ' SAR · ' || ev.title_en);
  return t.id;
end $$;

-- Send a ticket to a friend (free, once per ticket). New secret issued.
create or replace function public.send_ticket(p_ticket uuid, p_username text)
returns void language plpgsql security definer set search_path = public as $$
declare t tickets; r uuid;
begin
  select * into t from tickets where id = p_ticket and owner_id = auth.uid() for update;
  if not found or t.status <> 'active' then raise exception 'not_allowed'; end if;
  if t.transfer_count >= 1 then raise exception 'transfer_limit'; end if;
  select id into r from profiles where lower(username) = lower(p_username);
  if r is null then raise exception 'user_not_found'; end if;
  if r = auth.uid() then raise exception 'not_allowed'; end if;
  update tickets set owner_id = r, transfer_count = transfer_count + 1,
         secret = encode(extensions.gen_random_bytes(16),'hex') where id = t.id;
end $$;

-- LIVE QR: a code that changes every 15 seconds, signed with the ticket's secret.
create or replace function public.live_code(p_ticket uuid)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare t tickets; w bigint; sig text;
begin
  select * into t from tickets where id = p_ticket and owner_id = auth.uid();
  if not found or t.status <> 'active' then raise exception 'not_allowed'; end if;
  w := floor(extract(epoch from now()) / 15);
  sig := substr(encode(hmac(t.id::text || ':' || w, t.secret, 'sha256'),'hex'),1,20);
  return json_build_object('code', t.id || '.' || w || '.' || sig,
                           'expires_in', 15 - (floor(extract(epoch from now()))::bigint % 15));
end $$;

-- GATE SCANNER: staff only. Verifies signature + time window, then marks the ticket used.
create or replace function public.verify_code(p_code text, p_gate text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare parts text[]; t tickets; w bigint; now_w bigint; expected text; holder text; tname text; tgate text; l resale_listings;
begin
  if (select role from profiles where id = auth.uid()) not in ('staff','organizer') then
    return json_build_object('result','not_staff'); end if;
  parts := string_to_array(p_code, '.');
  if array_length(parts,1) <> 3 then return json_build_object('result','invalid'); end if;
  begin select * into t from tickets where id = parts[1]::uuid; exception when others then return json_build_object('result','invalid'); end;
  if not found then return json_build_object('result','invalid'); end if;
  w := parts[2]::bigint; now_w := floor(extract(epoch from now()) / 15);
  expected := substr(encode(hmac(t.id::text || ':' || w, t.secret, 'sha256'),'hex'),1,20);
  if expected <> parts[3] then return json_build_object('result','invalid'); end if;   -- old owner's code / forged
  select full_name into holder from profiles where id = t.owner_id;
  select name_en, gate into tname, tgate from ticket_types where id = t.ticket_type_id;
  if t.status = 'used' then
    return json_build_object('result','used','holder',holder,'type',tname,'scanned_at',t.scanned_at,'gate',t.scanned_gate); end if;
  if now_w - w > 1 then return json_build_object('result','expired','holder',holder); end if; -- screenshot
  if t.status <> 'active' then return json_build_object('result','invalid'); end if;
  if tgate <> p_gate then
    return json_build_object('result','wrong_gate','holder',holder,'type',tname,'gate',tgate); end if;
  update tickets set status = 'used', scanned_at = now(), scanned_gate = p_gate where id = t.id;
  -- release resale payout to the seller now that the buyer is in
  select * into l from resale_listings where ticket_id = t.id and status = 'sold' and not payout_released order by created_at desc limit 1;
  if found then
    update profiles set wallet_balance = wallet_balance + l.price where id = l.seller_id;
    insert into wallet_tx(user_id, amount, kind, note) values (l.seller_id, l.price, 'resale_payout', 'Resale payout');
    update resale_listings set payout_released = true where id = l.id;
  end if;
  return json_build_object('result','valid','holder',holder,'type',tname,'gate',tgate,'code',t.code);
end $$;

-- Wallet top-up (SIMULATED until a payment gateway is connected)
create or replace function public.top_up(p_amount numeric)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_amount <= 0 or p_amount > 2000 then raise exception 'bad_amount'; end if;
  update profiles set wallet_balance = wallet_balance + p_amount where id = auth.uid();
  insert into wallet_tx(user_id, amount, kind, note) values (auth.uid(), p_amount, 'topup', 'Top up (demo)');
end $$;

-- Reviews: only for people who held a ticket that was scanned (or event already over)
create or replace function public.add_review(p_event uuid, p_rating int, p_tags text[], p_body text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from tickets t join events e on e.id = t.event_id
                 where t.event_id = p_event and t.owner_id = auth.uid()
                   and (t.status = 'used' or e.starts_at < now())) then
    raise exception 'not_attended'; end if;
  insert into reviews(event_id, user_id, rating, tags, body) values (p_event, auth.uid(), p_rating, p_tags, p_body)
  on conflict (event_id, user_id) do update set rating = excluded.rating, tags = excluded.tags, body = excluded.body;
end $$;

-- Group chats
create or replace function public.create_group(p_name text, p_event uuid, p_usernames text[])
returns uuid language plpgsql security definer set search_path = public as $$
declare g uuid;
begin
  insert into groups(name, event_id, created_by) values (p_name, p_event, auth.uid()) returning id into g;
  insert into group_members values (g, auth.uid());
  insert into group_members select g, id from profiles where lower(username) = any(select lower(x) from unnest(p_usernames) x) and id <> auth.uid();
  return g;
end $$;

-- Delete account (App Store requirement). Fails while the user still holds active tickets.
create or replace function public.delete_account()
returns void language plpgsql security definer set search_path = public as $$
begin
  if exists(select 1 from tickets where owner_id = auth.uid() and status in ('active','listed')) then
    raise exception 'has_active_tickets'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- DEMO ONLY: lets a tester switch to gate-staff mode to try the scanner. Remove before launch.
create or replace function public.demo_toggle_staff()
returns text language plpgsql security definer set search_path = public as $$
declare r text;
begin
  update profiles set role = case when role = 'staff' then 'fan' else 'staff' end where id = auth.uid() returning role into r;
  return r;
end $$;

-- realtime for chat
alter publication supabase_realtime add table public.messages;

-- =====================================================================
-- SEED: demo events in Riyadh (coordinates are approximate)
-- =====================================================================
with e as (
  insert into public.events (title_en,title_ar,category,starts_at,venue_en,venue_ar,lat,lng,description_en,description_ar,color) values
  ('Riyadh Music Night','ليلة الرياض الموسيقية','music','2026-12-12 20:00+03','Boulevard City','بوليفارد سيتي',24.7716,46.6062,'A live music night with full stage production and a crowd that knows every word.','ليلة موسيقية حية بإنتاج مسرحي كامل وجمهور يحفظ كل كلمة.','#C2185B'),
  ('Rock Nights','ليالي الروك','music','2026-12-17 21:00+03','Riyadh Front','واجهة الرياض',24.8365,46.7316,'Loud guitars, big lights, one long night.','قيتارات عالية وأضواء كبيرة وليلة طويلة.','#6A1B9A'),
  ('Neon Beats','نيون بيتس','music','2027-01-15 22:00+03','Riyadh Front','واجهة الرياض',24.8352,46.7330,'An electronic night under neon lights.','ليلة إلكترونية تحت أضواء النيون.','#00838F'),
  ('Desert Derby','ديربي الصحراء','sports','2027-01-23 19:30+03','King Fahd Stadium','استاد الملك فهد',24.7890,46.8390,'The derby everyone has been waiting for.','الديربي اللي الكل ينتظره.','#2E7D32'),
  ('Stand-up Night','ليلة ستاند أب','shows','2026-12-20 21:00+03','Bakr Al-Shaddi Theatre','مسرح بكر الشدي',24.7705,46.6050,'Saudi comedians, one stage, no filter.','كوميديين سعوديين على مسرح واحد.','#E65100'),
  ('Esports Finals','نهائيات الرياضات الإلكترونية','gaming','2027-02-05 18:00+03','Boulevard Riyadh City Arena','أرينا بوليفارد الرياض',24.7690,46.6080,'Top teams battle it out live.','أفضل الفرق تتنافس مباشرة.','#283593'),
  ('Sunset Desert Camp','مخيم غروب الصحراء','camping','2027-01-08 16:00+03','Thumamah','الثمامة',25.0900,46.6300,'Campfire, stars and Saudi coffee.','نار وسماء صافية وقهوة سعودية.','#BF6E17'),
  ('Live Podcast Stage','بودكاست مباشر','podcasts','2026-11-20 19:00+03','Diriyah','الدرعية',24.7350,46.5750,'Your favourite hosts, live and unscripted.','مقدّموك المفضلون مباشرة بدون نص.','#455A64')
  returning id, title_en
)
insert into public.ticket_types (event_id,name_en,name_ar,price,quantity,gate)
select e.id, x.n_en, x.n_ar, x.price, x.qty, x.gate from e
cross join lateral (values
  ('General Admission','دخول عام',
     case e.title_en when 'Desert Derby' then 75 when 'Sunset Desert Camp' then 120 else 50 end, 2000, 'A'),
  ('Front Stage','أمام المسرح',
     case e.title_en when 'Desert Derby' then 150 else 120 end, 400, 'B'),
  ('VIP','كبار الشخصيات', 350, 80, 'D')
) as x(n_en,n_ar,price,qty,gate);

-- rating summary per event (public)
create view public.event_stats as
  select e.id as event_id, round(avg(r.rating)::numeric,1) as avg_rating, count(r.id)::int as review_count
  from events e left join reviews r on r.event_id = e.id group by e.id;
grant select on public.event_stats to anon, authenticated;
grant select on public.market to authenticated;

-- explicit API grants (works whether or not "auto-grant new tables" is enabled)
grant usage on schema public to anon, authenticated;
grant select on public.events, public.ticket_types, public.reviews, public.event_stats to anon, authenticated;
grant select on public.profiles, public.orders, public.tickets, public.resale_listings, public.wallet_tx,
               public.groups, public.group_members, public.messages, public.market to authenticated;
grant insert on public.messages to authenticated;
grant execute on function public.purchase_tickets, public.list_ticket, public.cancel_listing, public.buy_listing,
  public.send_ticket, public.live_code, public.verify_code, public.top_up, public.add_review, public.create_group,
  public.delete_account, public.demo_toggle_staff, public.is_member to authenticated;

-- =====================================================================
-- v2: saved events (heart button / Saved tab)
-- =====================================================================
create table if not exists public.saved_events (
  user_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  event_id uuid not null references public.events(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, event_id)
);
alter table public.saved_events enable row level security;
create policy "read own saved" on public.saved_events for select to authenticated using (user_id = auth.uid());
create policy "add own saved" on public.saved_events for insert to authenticated with check (user_id = auth.uid());
create policy "remove own saved" on public.saved_events for delete to authenticated using (user_id = auth.uid());
grant select, insert, delete on public.saved_events to authenticated;

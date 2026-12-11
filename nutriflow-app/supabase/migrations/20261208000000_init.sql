-- NutriFlow · esquema inicial (Postgres / Supabase)
-- Solo las tablas y columnas que usa el código hoy. Nombres de columnas iguales
-- a los del esquema MySQL anterior para no reescribir las consultas.
-- IDs en text (uuid generado por defecto): el código genera sus propios ids en varios sitios.

create extension if not exists pgcrypto;

-- updated_at automático (sustituye a ON UPDATE CURRENT_TIMESTAMP de MySQL)
create or replace function set_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ───────────── Usuarios y acceso ─────────────
create table users (
  id                    text primary key default gen_random_uuid()::text,
  email                 text not null unique,
  password_hash         text not null,
  name                  text not null,
  role                  text not null default 'user' check (role in ('user','admin')),
  avatar_type           text default 'initials' check (avatar_type in ('initials','preset','custom')),
  avatar_url            text,
  banner_type           text,
  banner_url            text,
  age                   int,
  weight_kg             numeric(5,2),
  height_cm             numeric(5,2),
  sex                   text check (sex in ('male','female','other')),
  activity_level        text check (activity_level in ('sedentary','light','moderate','active','very_active')),
  goal                  text check (goal in ('lose','maintain','gain')),
  daily_calorie_target  int,
  tdee                  int,
  bmr                   int,
  protein_goal          numeric(10,2),
  carb_goal             numeric(10,2),
  fat_goal              numeric(10,2),
  -- plan interno: free = Basic, premium = Pro, pro = Max
  subscription_plan     text not null default 'free' check (subscription_plan in ('free','premium','pro')),
  tier                  text not null default 'free' check (tier in ('free','premium','pro')),
  subscription_end      timestamptz,
  stripe_subscription_id text,
  referral_code         text not null unique,
  referred_by           text references users(id) on delete set null,
  referral_credits      int not null default 0,
  promo_code_id         text,
  promo_applied_at      timestamptz,
  promo_expires_at      timestamptz,
  email_verified        boolean not null default false,
  email_verified_at     timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create trigger users_updated_at before update on users for each row execute function set_updated_at();

create table email_verification_tokens (
  id          text primary key default gen_random_uuid()::text,
  user_id     text not null references users(id) on delete cascade,
  token       text not null unique,
  expires_at  timestamptz not null,
  used        boolean not null default false,
  created_at  timestamptz not null default now()
);
create index on email_verification_tokens (user_id);

create table password_reset_tokens (
  id          text primary key default gen_random_uuid()::text,
  user_id     text not null references users(id) on delete cascade,
  token       text not null unique,
  expires_at  timestamptz not null,
  used        boolean not null default false,
  created_at  timestamptz not null default now()
);
create index on password_reset_tokens (user_id);

-- ───────────── Registro diario ─────────────
create table foods (
  id                  text primary key default gen_random_uuid()::text,
  name                text not null,
  brand               text,
  calories            numeric(6,2) not null,
  protein             numeric(5,2) not null,
  carbs               numeric(5,2) not null,
  fat                 numeric(5,2) not null,
  fiber               numeric(5,2),
  serving_size        int default 100,
  serving_name        text default 'gramos',
  category            text not null,
  is_verified         boolean not null default false,
  is_priority         boolean not null default false,
  is_base_ingredient  boolean not null default false,
  ingredients         text,
  data_source         text default 'USDA',
  created_at          timestamptz not null default now()
);
create index on foods (lower(name));
create index on foods (category);

create table food_logs (
  id              text primary key default gen_random_uuid()::text,
  user_id         text not null references users(id) on delete cascade,
  food_id         text references foods(id) on delete set null,
  food_name       text not null,
  brand           text,
  calories        numeric(8,2) not null default 0,
  protein_g       numeric(7,2) not null default 0,
  carbs_g         numeric(7,2) not null default 0,
  fat_g           numeric(7,2) not null default 0,
  serving_size_g  numeric(10,2) default 100,
  serving_name    text,
  is_custom_food  boolean not null default false,
  meal_type       text not null default 'snack' check (meal_type in ('breakfast','lunch','dinner','snack')),
  log_date        date not null,
  created_at      timestamptz not null default now()
);
create index on food_logs (user_id, log_date);

create table daily_logs (
  id                        text primary key default gen_random_uuid()::text,
  user_id                   text not null references users(id) on delete cascade,
  log_date                  date not null,
  total_calories            numeric(8,2) not null default 0,
  total_protein             numeric(7,2) not null default 0,
  total_carbs               numeric(7,2) not null default 0,
  total_fat                 numeric(7,2) not null default 0,
  exercise_calories_burned  numeric(8,2) not null default 0,
  water_ml                  int not null default 0,
  weight_kg                 numeric(5,2),
  notes                     text,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now(),
  unique (user_id, log_date)
);
create trigger daily_logs_updated_at before update on daily_logs for each row execute function set_updated_at();

create table water_logs (
  id             text primary key default gen_random_uuid()::text,
  user_id        text not null references users(id) on delete cascade,
  amount_ml      int not null,
  beverage_type  text default 'water',
  log_date       date not null,
  created_at     timestamptz not null default now()
);
create index on water_logs (user_id, log_date);

-- ───────────── Ejercicio ─────────────
create table exercise_logs (
  id               text primary key default gen_random_uuid()::text,
  user_id          text not null references users(id) on delete cascade,
  exercise_name    text not null,
  exercise_type    text not null default 'strength',
  muscle_groups    jsonb,
  met_value        numeric(4,1) not null,
  duration_min     int not null default 0,
  calories_burned  numeric(8,2) not null default 0,
  notes            text,
  log_date         date not null,
  created_at       timestamptz not null default now()
);
create index on exercise_logs (user_id, log_date);

create table routines (
  id           text primary key default gen_random_uuid()::text,
  user_id      text not null references users(id) on delete cascade,
  name         text not null,
  description  text default '',
  day_of_week  int check (day_of_week between 0 and 6),
  exercises    jsonb,
  is_favorite  boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on routines (user_id);
create trigger routines_updated_at before update on routines for each row execute function set_updated_at();

-- ───────────── Coach IA ─────────────
create table chat_messages (
  id                text primary key default gen_random_uuid()::text,
  user_id           text not null references users(id) on delete cascade,
  conversation_id   text,
  role              text not null check (role in ('user','assistant')),
  content           text not null,
  context_snapshot  jsonb,
  created_at        timestamptz not null default now()
);
create index on chat_messages (user_id, created_at);
create index on chat_messages (conversation_id);

-- ───────────── Planes y pagos ─────────────
create table subscriptions (
  id                      text primary key default gen_random_uuid()::text,
  user_id                 text not null unique references users(id) on delete cascade,
  tier                    text not null default 'free' check (tier in ('free','premium','pro')),
  stripe_subscription_id  text,
  status                  text not null default 'active' check (status in ('active','canceled','past_due','trialing')),
  current_period_start    timestamptz,
  current_period_end      timestamptz,
  cancel_at_period_end    boolean not null default false,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);
create trigger subscriptions_updated_at before update on subscriptions for each row execute function set_updated_at();

create table promo_codes (
  id              text primary key default gen_random_uuid()::text,
  code            text not null unique,
  plan_type       text not null check (plan_type in ('premium','pro')),
  duration_type   text not null check (duration_type in ('days','months','lifetime')),
  duration_value  int not null,
  max_uses        int,
  used_count      int not null default 0,
  expires_at      timestamptz,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now()
);

create table referral_codes (
  id          text primary key default gen_random_uuid()::text,
  user_id     text not null references users(id) on delete cascade,
  code        text not null unique,
  created_at  timestamptz not null default now()
);
create index on referral_codes (user_id);

create table referrals (
  id                text primary key default gen_random_uuid()::text,
  referrer_id       text not null references users(id) on delete cascade,
  referred_user_id  text not null references users(id) on delete cascade,
  referral_code     text not null,
  rewarded          boolean not null default false,
  created_at        timestamptz not null default now(),
  unique (referrer_id, referred_user_id)
);

create table revenue_config (
  id                       int primary key,
  owner_percentage         numeric(5,4) not null default 0.7000,
  reinvestment_percentage  numeric(5,4) not null default 0.2000,
  ai_operator_percentage   numeric(5,4) not null default 0.1000,
  minimum_payout           numeric(10,2) not null default 10.00,
  payout_currency          text not null default 'USD',
  updated_at               timestamptz not null default now()
);
insert into revenue_config (id) values (1);

create table revenue_records (
  id                  text primary key default gen_random_uuid()::text,
  amount              numeric(10,2) not null,
  source              text not null check (source in ('subscription','adsense','affiliate','sponsorship','other')),
  owner_share         numeric(10,2) not null,
  reinvestment_share  numeric(10,2) not null,
  ai_operator_share   numeric(10,2) not null,
  distributed         boolean not null default false,
  payout_status       text not null default 'pending' check (payout_status in ('pending','processing','completed','failed')),
  payout_date         timestamptz,
  metadata            jsonb,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index on revenue_records (created_at);
create trigger revenue_records_updated_at before update on revenue_records for each row execute function set_updated_at();

-- ───────────── Otros ─────────────
create table notifications (
  id          text primary key default gen_random_uuid()::text,
  user_id     text not null references users(id) on delete cascade,
  type        text not null default 'daily_tip',
  title       text not null,
  message     text not null,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);
create index on notifications (user_id, is_read, created_at);

create table support_tickets (
  id          text primary key default gen_random_uuid()::text,
  user_id     text not null references users(id) on delete cascade,
  subject     text not null,
  message     text not null,
  status      text not null default 'open' check (status in ('open','in_progress','resolved','closed')),
  priority    text not null default 'medium' check (priority in ('low','medium','high','urgent')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index on support_tickets (user_id);
create trigger support_tickets_updated_at before update on support_tickets for each row execute function set_updated_at();

create table articles (
  id                  text primary key default gen_random_uuid()::text,
  title               text not null,
  slug                text not null unique,
  summary             text not null,
  content             text not null,
  category            text not null check (category in ('basics','weight_management','advanced','recipes','tips')),
  image_url           text,
  is_premium          boolean not null default false,
  is_verified         boolean not null default false,
  author_name         text,
  author_credentials  text,
  read_time_minutes   int default 5,
  published_at        timestamptz not null default now(),
  created_at          timestamptz not null default now()
);
create index on articles (category);

-- ───────────── Seguridad ─────────────
-- El servidor Next.js se conecta como "postgres" (salta RLS). Activar RLS sin políticas
-- cierra la API REST pública de Supabase (anon key) a todas estas tablas.
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

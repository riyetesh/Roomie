-- Roomie initial relational schema.
-- Apply in a Supabase SQL editor after creating a project.
-- Finance and gamification are deliberately separate domains.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  currency char(3) not null default 'EUR',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.household_members (
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role = 'member'),
  joined_at timestamptz not null default now(),
  is_active boolean not null default true,
  primary key (household_id, user_id)
);

create or replace function public.is_household_member(target_household uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.household_members
    where household_id = target_household and user_id = auth.uid() and is_active
  );
$$;

create table if not exists public.task_proposals (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  proposed_by uuid not null references public.profiles(id),
  title text not null,
  description text,
  category text not null,
  effort smallint not null check (effort between 1 and 5),
  difficulty smallint not null check (difficulty between 1 and 5),
  recurrence jsonb,
  status text not null default 'voting' check (status in ('voting','approved','rejected','withdrawn')),
  created_at timestamptz not null default now()
);

create table if not exists public.proposal_votes (
  proposal_id uuid not null references public.task_proposals(id) on delete cascade,
  user_id uuid not null references public.profiles(id),
  vote text not null check (vote in ('approve','reject','abstain')),
  created_at timestamptz not null default now(),
  primary key (proposal_id, user_id)
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  source_proposal_id uuid references public.task_proposals(id),
  title text not null,
  description text,
  category text not null,
  effort smallint not null check (effort between 1 and 5),
  difficulty smallint not null check (difficulty between 1 and 5),
  xp_reward integer not null check (xp_reward >= 0),
  recurrence jsonb,
  claim_deadline timestamptz,
  due_at timestamptz,
  status text not null default 'available' check (status in ('available','claimed','assigned','in_progress','submitted','completed','disputed','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.task_assignments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references public.profiles(id),
  assignment_method text not null check (assignment_method in ('claimed','rotation','swap')),
  assigned_at timestamptz not null default now(),
  accepted_at timestamptz,
  completed_at timestamptz,
  status text not null default 'active' check (status in ('active','submitted','completed','missed','swapped','cancelled'))
);

create table if not exists public.task_checklist_items (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  label text not null,
  position integer not null default 0
);

create table if not exists public.task_checklist_progress (
  checklist_item_id uuid not null references public.task_checklist_items(id) on delete cascade,
  assignment_id uuid not null references public.task_assignments(id) on delete cascade,
  completed_by uuid references public.profiles(id),
  completed_at timestamptz,
  primary key (checklist_item_id, assignment_id)
);

create table if not exists public.task_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.task_assignments(id),
  submitted_by uuid not null references public.profiles(id),
  note text,
  evidence_urls text[] not null default '{}',
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected','disputed')),
  submitted_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table if not exists public.task_disputes (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.task_submissions(id) on delete cascade,
  raised_by uuid not null references public.profiles(id),
  reason text not null,
  evidence_urls text[] not null default '{}',
  status text not null default 'open' check (status in ('open','upheld','dismissed')),
  created_at timestamptz not null default now()
);

-- Append-only ledger of earned or reversed XP. Never store a mutable XP balance as source of truth.
create table if not exists public.xp_transactions (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references public.profiles(id),
  task_submission_id uuid references public.task_submissions(id),
  amount integer not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.badges (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  description text not null,
  rarity text not null default 'common' check (rarity in ('common','rare','epic','legendary'))
);

create table if not exists public.user_badges (
  user_id uuid not null references public.profiles(id),
  badge_id uuid not null references public.badges(id),
  household_id uuid not null references public.households(id) on delete cascade,
  awarded_at timestamptz not null default now(),
  primary key (user_id, badge_id, household_id)
);

create table if not exists public.accounting_periods (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  label text not null,
  starts_on date not null,
  ends_on date not null,
  status text not null default 'open' check (status in ('open','review','closed')),
  closed_at timestamptz,
  closed_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  check (ends_on >= starts_on)
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  period_id uuid not null references public.accounting_periods(id),
  paid_by uuid not null references public.profiles(id),
  title text not null,
  merchant text,
  receipt_url text,
  purchased_on date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.expense_items (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.expenses(id) on delete cascade,
  name text not null,
  amount_cents bigint not null check (amount_cents > 0),
  category text not null default 'other'
);

create table if not exists public.expense_participants (
  expense_item_id uuid not null references public.expense_items(id) on delete cascade,
  user_id uuid not null references public.profiles(id),
  share_weight numeric(10,4) not null default 1 check (share_weight > 0),
  primary key (expense_item_id, user_id)
);

create table if not exists public.settlements (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  period_id uuid not null references public.accounting_periods(id),
  payer_id uuid not null references public.profiles(id),
  payee_id uuid not null references public.profiles(id),
  amount_cents bigint not null check (amount_cents > 0),
  status text not null default 'pending' check (status in ('pending','confirmed','disputed')),
  note text,
  created_at timestamptz not null default now(),
  confirmed_at timestamptz,
  check (payer_id <> payee_id)
);

-- Enable RLS. Policies below grant access only to active household members.
alter table public.profiles enable row level security;
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.task_proposals enable row level security;
alter table public.proposal_votes enable row level security;
alter table public.tasks enable row level security;
alter table public.task_assignments enable row level security;
alter table public.task_checklist_items enable row level security;
alter table public.task_checklist_progress enable row level security;
alter table public.task_submissions enable row level security;
alter table public.task_disputes enable row level security;
alter table public.xp_transactions enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;
alter table public.accounting_periods enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_items enable row level security;
alter table public.expense_participants enable row level security;
alter table public.settlements enable row level security;

create policy "Profiles visible to household peers" on public.profiles for select to authenticated
using (id = auth.uid() or exists (
  select 1 from public.household_members mine
  join public.household_members theirs on theirs.household_id = mine.household_id
  where mine.user_id = auth.uid() and theirs.user_id = profiles.id
));

create policy "Members can view their households" on public.households for select to authenticated
using (public.is_household_member(id));
create policy "Authenticated users can create households" on public.households for insert to authenticated
with check (created_by = auth.uid());
create policy "Members can view household membership" on public.household_members for select to authenticated
using (public.is_household_member(household_id));
create policy "Users can join as themselves" on public.household_members for insert to authenticated
with check (user_id = auth.uid());

create policy "Members can view proposals" on public.task_proposals for select to authenticated
using (public.is_household_member(household_id));
create policy "Members can propose tasks" on public.task_proposals for insert to authenticated
with check (public.is_household_member(household_id) and proposed_by = auth.uid());
create policy "Members can view votes" on public.proposal_votes for select to authenticated
using (exists (select 1 from public.task_proposals p where p.id = proposal_id and public.is_household_member(p.household_id)));
create policy "Members can vote as themselves" on public.proposal_votes for insert to authenticated
with check (user_id = auth.uid() and exists (select 1 from public.task_proposals p where p.id = proposal_id and public.is_household_member(p.household_id)));
create policy "Members can change own vote" on public.proposal_votes for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "Members can view tasks" on public.tasks for select to authenticated
using (public.is_household_member(household_id));
create policy "Members can create tasks" on public.tasks for insert to authenticated
with check (public.is_household_member(household_id));
create policy "Members can view assignments" on public.task_assignments for select to authenticated
using (exists (select 1 from public.tasks t where t.id = task_id and public.is_household_member(t.household_id)));
create policy "Members can create assignments" on public.task_assignments for insert to authenticated
with check (exists (select 1 from public.tasks t where t.id = task_id and public.is_household_member(t.household_id)));
create policy "Members can view task checklists" on public.task_checklist_items for select to authenticated
using (exists (select 1 from public.tasks t where t.id = task_id and public.is_household_member(t.household_id)));
create policy "Members can view checklist progress" on public.task_checklist_progress for select to authenticated
using (exists (select 1 from public.task_assignments a join public.tasks t on t.id=a.task_id where a.id=assignment_id and public.is_household_member(t.household_id)));
create policy "Members can update checklist progress" on public.task_checklist_progress for all to authenticated
using (completed_by = auth.uid() or exists (select 1 from public.task_assignments a join public.tasks t on t.id=a.task_id where a.id=assignment_id and public.is_household_member(t.household_id)))
with check (exists (select 1 from public.task_assignments a join public.tasks t on t.id=a.task_id where a.id=assignment_id and public.is_household_member(t.household_id)));
create policy "Members can view submissions" on public.task_submissions for select to authenticated
using (exists (select 1 from public.task_assignments a join public.tasks t on t.id=a.task_id where a.id=assignment_id and public.is_household_member(t.household_id)));
create policy "Assigned users can submit tasks" on public.task_submissions for insert to authenticated
with check (submitted_by = auth.uid() and exists (select 1 from public.task_assignments a where a.id=assignment_id and a.user_id=auth.uid()));
create policy "Members can view disputes" on public.task_disputes for select to authenticated
using (exists (select 1 from public.task_submissions s join public.task_assignments a on a.id=s.assignment_id join public.tasks t on t.id=a.task_id where s.id=submission_id and public.is_household_member(t.household_id)));
create policy "Members can raise disputes" on public.task_disputes for insert to authenticated
with check (raised_by=auth.uid() and exists (select 1 from public.task_submissions s join public.task_assignments a on a.id=s.assignment_id join public.tasks t on t.id=a.task_id where s.id=submission_id and public.is_household_member(t.household_id)));

create policy "Members can view XP" on public.xp_transactions for select to authenticated
using (public.is_household_member(household_id));
create policy "Members can view badges" on public.badges for select to authenticated using (true);
create policy "Members can view awarded badges" on public.user_badges for select to authenticated
using (public.is_household_member(household_id));

create policy "Members can view periods" on public.accounting_periods for select to authenticated
using (public.is_household_member(household_id));
create policy "Members can create periods" on public.accounting_periods for insert to authenticated
with check (public.is_household_member(household_id));
create policy "Members can view expenses" on public.expenses for select to authenticated
using (public.is_household_member(household_id));
create policy "Members can add expenses" on public.expenses for insert to authenticated
with check (public.is_household_member(household_id) and paid_by=auth.uid());
create policy "Members can view expense items" on public.expense_items for select to authenticated
using (exists (select 1 from public.expenses e where e.id=expense_id and public.is_household_member(e.household_id)));
create policy "Members can add expense items" on public.expense_items for insert to authenticated
with check (exists (select 1 from public.expenses e where e.id=expense_id and public.is_household_member(e.household_id)));
create policy "Members can view expense participants" on public.expense_participants for select to authenticated
using (exists (select 1 from public.expense_items i join public.expenses e on e.id=i.expense_id where i.id=expense_item_id and public.is_household_member(e.household_id)));
create policy "Members can add expense participants" on public.expense_participants for insert to authenticated
with check (exists (select 1 from public.expense_items i join public.expenses e on e.id=i.expense_id where i.id=expense_item_id and public.is_household_member(e.household_id)));
create policy "Members can view settlements" on public.settlements for select to authenticated
using (public.is_household_member(household_id));
create policy "Members can propose settlements" on public.settlements for insert to authenticated
with check (public.is_household_member(household_id) and payer_id=auth.uid());

-- Note: production writes that change proposal/task status, issue XP, close periods or confirm
-- settlements should be implemented as transactional RPCs with explicit majority checks.

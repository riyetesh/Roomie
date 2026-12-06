# Roomie

A shared-household operating system that combines fair chore coordination and playful gamification with a separate, auditable expense ledger.

## Product principles

- Household decisions use majority approval; there is no permanent household admin.
- Approved tasks can be claimed by any eligible roommate. Unclaimed tasks are assigned using workload-aware rotation.
- XP rewards verified effort, not task count or spending.
- Individual competition is balanced with collective household goals.
- Expenses are itemised and split only among selected beneficiaries. Finance never affects gamification.
- Closed accounting periods are archived, not deleted.

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS
- Supabase (Auth, PostgreSQL, Realtime, Storage)
- Vercel

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

The initial interface runs in demo mode without Supabase credentials. Configure Supabase using `supabase/schema.sql` before enabling shared accounts and persistent data.

## Current status

The first milestone is a responsive interactive product prototype with task proposals and voting, claiming and rotation, gamification surfaces, and item-level expense splitting. Supabase persistence and production authentication are the next milestone.

# Roomie product specification

## Product promise

Roomie helps shared households coordinate responsibilities fairly, build reliable habits and maintain transparent shared finances.

## Product boundaries

Roomie has two connected but independent domains:

1. **Household tasks and gamification:** proposals, majority voting, claiming, workload-aware assignment, checklists, completion review, disputes, XP, streaks, badges, quests and contribution analytics.
2. **Household finance:** item-level purchases, beneficiary selection, expense splitting, balances, settlements, monthly review and immutable period archives.

Expenses never generate XP, badges, streaks, reputation or leaderboard points.

## Governance

- No permanent household administrator.
- Any active member can propose tasks and rule changes.
- Approval requires strictly more than half of all eligible active members.
- The proposer may vote; no proposal is auto-approved by its creator.
- Abstentions are not approvals.
- Each member has one changeable vote per proposal.
- The proposal closes when it reaches a majority or when rejection becomes mathematically unavoidable.
- Membership changes should take effect only after a transparent household vote.

## Task lifecycle

Proposed → Voting → Approved → Available → Claimed or Rotation-assigned → In progress → Submitted → Verified/Disputed → Completed.

Task templates support daily, weekly, selected weekdays, monthly and custom recurrence. Recurrence creates new task instances and does not overwrite historical assignments.

## Allocation and fairness

Claiming is open to eligible household members. If nobody claims a task by its claim deadline, the rotation engine assigns it to the eligible member with the largest workload deficit.

The fairness model uses estimated effort rather than raw task count. Initial signals:
- effort-weighted assignments over rolling 28-day and 90-day windows;
- outstanding assigned effort;
- time since last comparable chore;
- approved unavailability;
- accepted swaps and completed work.

A task claim does not create XP. A completed, verified task does. Voluntary work is included in contribution totals but the rotation engine should prevent it from being used to evade assigned duties. The allocation model must be explainable to every household member.

## Gamification

- XP is awarded after verified completion using household-approved effort and difficulty values.
- XP ledger is append-only; corrections are compensating transactions.
- Levels use cumulative XP; leaderboards use selectable weekly/monthly/all-time periods.
- Streaks count eligible days, not every calendar day. Approved absence and days without an eligible responsibility do not break a streak.
- Badges represent milestones and behaviours, not spending.
- Individual rankings coexist with collective quests and household milestones.
- Reliability and cooperation are separate indicators from XP.
- Avoid punitive XP loss, public shaming and incentives to create unnecessary chores.

## Completion and disputes

Simple tasks can use self-confirmation; higher-impact tasks can require checklist completion or peer verification. A dispute must include a reason and may include evidence. XP remains provisional while a submission is disputed. Decisions and reversals are auditable. Avoid retaliatory disputes through rate limits, response windows and transparent records.

## Expenses

Each receipt contains one or more expense items. Each item has a price, category and participant list. The payer is separate from the beneficiaries. An item's cost is divided across its participants, supporting equal or weighted shares. Personal purchases can have one participant.

Store monetary values as integer minor units (for EUR, cents). Repayments are settlements, not new expenses. Net balances are calculated from payments minus allocated shares. The settlement suggestion should minimise transfers while preserving exact cents.

## Accounting periods

Periods move through Open → Review → Closed. Closing requires transaction review, resolution of disputes and settlement confirmation. Closed periods are immutable to normal users. Corrections are append-only adjustment entries. Archives remain accessible and exportable.

## First release

1. Responsive household dashboard and navigation.
2. Task proposals, majority voting and task pool.
3. Claiming, rotation rules and checklists.
4. Completion submissions and task history.
5. XP, streak, badge and leaderboard views.
6. Item-level expense entry and participant splits.
7. Monthly balance and settlement view.
8. Supabase authentication, membership isolation and RLS.
9. Real-time updates and notification foundation.

## Non-functional requirements

- Every household-owned row is scoped by household ID.
- Enforce household membership in PostgreSQL RLS.
- Server-side transactional operations for voting thresholds, task assignment, XP issuance and period closing.
- Idempotency keys for scheduled task generation and reward issuance.
- Audit trails for decisions, status changes, financial adjustments and settlements.
- Accessible controls, responsive layout and keyboard support.

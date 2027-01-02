---
status: canonical
verified: 2027-01-02
owner: founder
scope:
  [
    apps/mobile/src/contexts/goals,
    packages/ui/src/day-strip,
    packages/ui/src/month-grid,
    apps/mobile/messages/en/goals.json,
    apps/mobile/messages/pl/goals.json,
  ]
summary:
  Streak freeze for the Daily goal (v0.19.0) - earned, never bought; used by itself on a missed past
  day so the streak carries on; derived from goal and Activity history, nothing stored.
---

# Streak freeze (v0.19.0)

A forgiveness mechanic for the Daily goal streak, in the spirit of Duolingo's freeze but with no
currency: one missed day no longer wipes out weeks of habit. It fits the brand rule "never streaks
you lose" (`docs/decisions/brand-foundations-2026-10-20.md`) as long as freezes never feel like a
currency: no warnings, nothing shown at 0 held, the calendar never says "missed".

Planned by product-manager (rules, copy, acceptance) and rn-architect (model, cost) on 2027-01-02.

## Rules

1. **Earning.** Every 7th met day of the current run earns one freeze
   (`STREAK_FREEZE.earnEveryDays`). At most 2 are held (`maxHeld`); an earn at the cap is lost,
   nothing is banked. Frozen days neither count toward the 7 nor reset the count.
2. **Use.** A past day (yesterday or earlier) with a goal set and not met is frozen by itself when a
   freeze is held and a run is going (run above 0). One freeze per day, oldest first. Today is never
   frozen: the day isn't over.
3. **Counting.** A frozen day keeps the run alive and adds 0: 5 met, 1 frozen, 3 met is an 8-day
   streak. The month summary's longest streak follows the same rule.
4. **Goal off.** A day with the goal off or never set ends the run and spends nothing. Held freezes
   are kept (also when a run breaks on a miss with none held).
5. **Derived, not stored.** No migration, no outbox event, nothing in the API or backup. An Apple
   Health import that fills a frozen day gives the freeze back. Earning runs over the whole goal
   history, so after the update a long run already holds freezes and an old longest streak may grow
   once.

## Model

- `domain/goal-streak.ts`: `StreakState { run, held, sinceEarn, lastFrozen }` at the start of a day,
  `settleDay`, and `goalTimeline(starts, history, calendar, from, today)`: every day from the first
  goal day settled in order. The card takes the last 7 days, the calendar its months: one function,
  so both screens agree.
- `GoalDay.frozen`; `DailyGoalView` carries `streak`, `freezesHeld`, `lastFrozen` and the state
  before the week (so a live recording re-settles the week); `GoalMonth.before`;
  `GoalMonthSummary.frozenDays`.
- `GetDailyGoal` reads Activity starts once, from the first goal day (the balance depends on every
  day since; no backward window is provably exact). About 730 rows a year at two Activities a day,
  through `idx_log_activities_started`. A stored checkpoint can come later if that grows.

## UI

- **Goal card:** a snowflake with "N freezes" next to the streak when at least one is held; it opens
  the info sheet. With none held and a streak going, a quiet "What's a freeze?" link instead. "A
  freeze kept your streak going yesterday" all day when yesterday was frozen.
- **7-day strip and month calendar:** frozen days get a snowflake mark, not colour alone, distinct
  from met and from unmet; VoiceOver says "frozen".
- **Info sheet:** how to earn (7 days, hold 2), how it's used, goal-off ends the streak, progress to
  the next freeze.
- Polish: _zamrożenie serii_ (plural _zamrożenia_, genitive _zamrożeń_); a day is _zamrożony_.

## Acceptance

1. 7 met days in a row hold 1 freeze; 14 hold 2; 21 still 2.
2. 7 met, 1 unmet past day with a goal, today met: streak 8, 0 held, the unmet day shows frozen.
3. 14 met and 2 unmet past days: both frozen, streak unbroken; a 3rd unmet day ends it.
4. An unmet today is never frozen and spends nothing.
5. A goal-off day inside a run ends it, spends nothing, held freezes stay.
6. A Health import filling a frozen day: the day is met, the freeze is back, the streak grows by 1.
7. Yesterday frozen: the card shows the saved line. 0 held: no snowflake count, no warning.
8. A frozen day in a month: the longest streak bridges it without counting it.
9. Every key in English and Polish; `audit:i18n` passes.

## Out of scope

Buying freezes, any currency or shop, using a freeze by hand, notifications, repairing a broken
streak, rest-day schedules, achievements for freezes, celebration animations, the web portal, API or
backup changes.

## Risks

- A second number could make the streak feel like a currency: hidden at 0, never a warning.
- "Why is my streak 8 over 9 days?": the info sheet says a frozen day doesn't add. Cheapest test:
  show three testers the card and ask them to explain the count.
- The Daily goal itself is untested with users (`docs/product/feature-scope.md`).

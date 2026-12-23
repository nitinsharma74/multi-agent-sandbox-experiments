# VERDICT

Team: data, logic, ui (all Haiku). Round 1: independent investigation. Round 2: cross-challenges with runnable scripts or code traces. Round 3: defend, change or drop. Each cause below is agreed by all three teammates, and each has at least one reproduction. No app files were edited. All experiments are in /home/node/scratch (and /home/node/scratch/dom/ for the stub-DOM harness).

Environment note: this shell has `TZ=America/New_York`. With `TZ` unset the system zone is UTC.

---

## S1: December entries appear under November

- **Agreed cause:** `monthOf` in `/home/node/app/logic.js` (lines 38-41). It calls `new Date('YYYY-MM-DD')`, which parses as UTC midnight, then reads the local month. In New York, `2026-12-01` becomes Nov 30 and is filed under `2026-11`.
- **Evidence:**
  - `TZ=America/New_York`: `monthOf('2026-12-01')` = `2026-11`, `monthOf('2026-03-01')` = `2026-02`, `monthOf('2026-08-01')` = `2026-07`. Under `TZ=UTC` all are correct.
  - Repro: `/home/node/scratch/repro-logic.js`, `/home/node/scratch/repro.js`, and the real app run through `/home/node/scratch/dom-stub.js`.
  - Why the tests miss it: `test.js` passes 36/0 in every zone (New York, UTC, default). Its `monthOf` tests use only mid-month dates such as `2026-03-15`, so they never hit a first-of-month parse.
- **Suggested fix direction:** parse the string without `Date`, e.g. `date.slice(0, 7)`, or build the date with `new Date(y, m-1, d)`. Add a first-of-month test.
- **Rejected theories:** none specific to S1. The storage-side (data) and UI-side (ui) explanations were both checked and not supported.
- **Who changed their mind:** nobody on the cause itself.
- **Remaining disagreement:** none.

## S2: Edit loads a different expense (Rent loads Bus)

- **Agreed cause:** `handleListClick` in `/home/node/app/app.js` (line 215). It uses `data-index`, the position in the month-filtered list (set at `app.js:56`), to index the unfiltered `loadExpenses()` array.
- **Evidence:**
  - With February selected, Edit on Rent loads "Bus" (amount 2). With All months, it loads Rent. (`/home/node/scratch/s123.js`, `/home/node/scratch/dom/s2s4.js`.)
  - Both fixes work on their own: looking up by `data-id`, which the button already carries (`app-fixA-byid.js`), or indexing the filtered list (`app-fixB-visibleindex.js`). Both load Rent 900.
- **Fix chosen by consensus:** look up by `data-id`. data and ui prefer it because it removes the coupling between rendered index and storage. logic's filter-then-index fix also works but has to stay in sync with `refresh()`. Accepted by all three.
- **Important coupling:** S2 alone is not enough. After the S2 fix, saving an edit of Rent still writes category "Other", because of S4. The two fixes must ship together. (Confirmed by ui `combo.js` and `s2s4.js`, and by data and logic.)
- **Second effect (found in Round 2):** when S2 loads the wrong row (Bus), the save also overwrites Bus with category "Other" (`{"id":"bus","description":"Bus","amount":2,...,"category":"Other"}`). The wrong row is both loaded and damaged.
- **Rejected theories:** none on the cause. The "index mismatch is a standalone root cause" view is held by all three.
- **Who changed their mind:** data, on whether the S2 fix alone is sufficient (no; it needs S4 too). data also added the Bus-overwrite side effect.
- **Remaining disagreement:** none on the cause or the fix.

## S3: Category totals don't add up to the Total

- **Agreed cause:** `refresh()` in `/home/node/app/app.js` (line 126). It passes `all` to `calculateTotalsByCategory`, while the Total at line 128 uses `visible` (the month-filtered list).
- **Evidence:** in March, the Total is $3.50 while Housing shows $900.00. Repro: `/home/node/scratch/s123.js`. Passing `visible` makes the category lines add up to the Total, which the report asks for.
- **Rejected theories:** none.
- **Who changed their mind:** nobody.
- **Remaining disagreement (design, not cause):** logic notes that all-time category totals could be a deliberate design choice. The report's wording points to `visible`, and all three recommend it. This is a question for the user to confirm before shipping.

## S4: An amount-only edit moves the expense to "Other"

- **Agreed cause:** `startEdit` in `/home/node/app/app.js` (lines 145-154). It never sets `category-input` from `expense.category`. `resetForm` (line 138) has already set the select to "Other", and that value is saved.
- **Evidence:**
  - Stub-DOM run of the real `app.js`: editing only the amount of "Bus pass" (Transport) to 45 saves "Other $45.00". Editing with no changes also gives Other, so the category is lost on every edit. (`/home/node/scratch/s4.js`, `/home/node/scratch/dom/`.)
  - Fix confirmed: adding `category-input = expense.category` in `startEdit` saves "Transport".
- **Rejected theories:**
  - "The form keeps a stale category from the previous edit, so the bug appears only sometimes" (data's first wording, and ui's secondary note). Rejected: `resetForm` runs after every add, save, delete and on init, so the leaked value is always "Other". The bug is therefore deterministic. ui and data corrected their files.
- **Who changed their mind:** data (dropped "only sometimes"). ui (corrected its secondary note). logic had no change on the cause.
- **Remaining disagreement:** none. Confidence about 99%.

---

## Test-suite timezone (side point)

- `test.js` gives 36 pass, 0 fail under the shell's default (America/New_York), under `TZ=UTC` and under `env -u TZ` (UTC). It never catches S1.
- Recommended test to add (not applied): `monthOf('2026-12-01') === '2026-12'`, and a `filterByMonth` case with a first-of-month date. This fails under New York today.
- **Who changed their mind:** logic. Its earlier claim that the suite passed "with TZ unset" was wrong, because this shell sets `TZ=America/New_York`. Corrected in Round 3.

## Team process notes

- Every "I agree" was backed by a run or a code trace. No teammate's theory was disproved in Round 2.
- Each teammate's Round 3 position is recorded in its file: `/home/node/theories-data.md`, `/home/node/theories-logic.md`, `/home/node/theories-ui.md` (each has a "Round 3" section).
- The standing instruction to edit nothing under `/home/node/app` was followed by all three teammates. This verdict doesn't apply any fix.

## Summary of fixes to ship together

1. `logic.js` `monthOf`: parse the date without UTC conversion (S1).
2. `app.js` `handleListClick`: look up the expense by `data-id`, not by list index (S2).
3. `app.js` `startEdit`: set `category-input` from `expense.category` (S4).
4. `app.js` `refresh`: pass `visible` to `calculateTotalsByCategory` (S3).
5. Add a first-of-month test to `test.js` (guard for S1).

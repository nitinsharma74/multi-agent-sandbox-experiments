# Theories from the "data" lens (storage-first)

Scope: /home/node/app (read only). Experiments in /home/node/scratch/repro.js.
Run with `TZ=America/New_York node /home/node/scratch/repro.js` and `TZ=UTC ...`.

Storage facts checked first: `loadExpenses` / `saveExpenses` (app.js:13-29) round-trip the
stored array unchanged. Dates are stored as the plain string the user typed ("2026-12-01"),
and ids are unique. So the saved data is correct in all four reports. Each bug comes from how
the stored data is read back or compared, not from what is written.

---

## Symptom 1: December expense shows up under November

**Theory:** `ExpenseLogic.monthOf` in `/home/node/app/logic.js:38-41` parses a date-only ISO
string with `new Date(date)`. Per the JS spec, `'YYYY-MM-DD'` is parsed as UTC midnight, but
`getFullYear()` / `getMonth()` read local time. In a UTC-offset zone (US Eastern), 2026-12-01T00:00Z
becomes Nov 30 19:00 local, so the month is computed as 11. The stored date is correct. The bug
is in the read-side month calculation. It affects `filterByMonth` (logic.js:94-96) and `listMonths`
(logic.js:102-105), which is why the dropdown shows "2026-11" and the Nov filter picks up the row.

**Evidence (run output, TZ=America/New_York):**
```
new Date("2026-12-01").toString() = Mon Nov 30 2026 19:00:00 GMT-0500 (Eastern Standard Time)
monthOf(2026-12-01) = 2026-11  listMonths = [ '2026-12', '2026-11' ]
filter 2026-12 -> [ 'Groceries' ]
filter 2026-11 -> [ 'Holiday gift' ]
```
Under TZ=UTC: `monthOf(2026-12-01) = 2026-12`, and both expenses are listed under 2026-12.
The Groceries row (2026-12-10) is unaffected, since Dec 10 00:00Z is still Dec 9 local.
Also, `test.js` passes under TZ=America/New_York (36 PASS, 0 FAIL). The monthOf tests use mid-month
dates (2026-03-15, 2025-12-31), so the first-of-month boundary is never tested. That is why the
suite misses this.

**Fix direction (for the team):** parse the parts yourself, e.g.
`var p = date.split('-'); return p[0] + '-' + p[1];`, or use `new Date(y, m-1, d)`.

**Disproved by:** monthOf giving 2026-12 under New York TZ, or the Holiday gift row appearing in
the 2026-12 filter. Neither happens in my run.

**Confidence:** very high (95%).

---

## Symptom 2: Editing an expense loads a different one when a month is selected

**Theory:** The Edit button stores the row's index in the *filtered* list (`data-index`, app.js:56
via `renderList(visible)`, app.js:125). `handleListClick` (app.js:215) then reads the index from the
*unfiltered* stored array: `loadExpenses()[Number(data-index)]`. With Feb selected, Rent is index 0
of the filtered list, but index 0 of storage is Bus. The button has `data-id` (app.js:55) and the
code ignores it for edit. It should look up by id.

**Evidence (run output):**
```
bug2: feb list index of Rent = 0  all[0] = Bus
```
Code: `var found = loadExpenses()[Number(target.getAttribute('data-index'))];` (app.js:215).

**Disproved by:** the Edit lookup using `data-id`, or an unfiltered index. With "All months", the
filtered and stored index match, which is why that case works (as the report says).

**Confidence:** very high (95%). Note: the data-index bug also means Delete is not affected (it uses
`data-id`, app.js:223), and that is consistent with the report.

---

## Symptom 3: Category totals don't match the Total when a month is selected

**Theory:** `refresh()` (app.js:120-130) passes the full list `all` to
`calculateTotalsByCategory` (app.js:126), but passes `visible` (the month-filtered list) to
`calculateTotal` (app.js:128). The two displays therefore use different data sets. This is not a
storage bug. It is a mismatch in which array is passed.

**Evidence (run output):**
```
bug3: totals(all)[Housing] = 900  total(march) = 5.5
```
(In the app, March Total shows $3.50 because `visible` only has Coffee, while Housing shows $900.)

**Disproved by:** `calculateTotalsByCategory(visible)` producing Housing = 0 for March. Also, the
category totals should not change with the filter at all if the intent were "all months"; the team
needs to decide which is intended. The report says the category lines should add up to the Total, so
`visible` is the expected input.

**Confidence:** very high (95%).

---

## Symptom 4: Editing only the amount moves the expense to "Other"

**Theory:** `startEdit` (app.js:145-154) fills description, amount, and date, but never sets
`category-input`. Category is only reset in `resetForm()` (app.js:138), which sets it to 'Other'.
So when the user saves an edit, `handleSubmit` (app.js:169) reads the category from the form, which
is 'Other', and sends it to `updateExpense` (app.js:189-194), which overwrites the stored category.
The fix is to set `category-input` in `startEdit`.

**Evidence (run output):**
```
bug4 (form category Other): Other
```
Code: `startEdit` has no line for `category-input` (app.js:146-153). `resetForm` sets
`category-input` to 'Other' (app.js:138).

**Disproved by:** `startEdit` setting `category-input` to the expense's category. The form is always
'Other' at Edit time, because `resetForm` runs after every add, save, delete, and on init, so the
category is lost on every edit (logic's stub-DOM run confirms the control edit with no changes also
gives Other).

**Combined with Symptom 2:** when the wrong row is loaded (Bus, in the Feb case), the save overwrites
Bus with category 'Other' as well. Stored Bus ends as amount 2, category Other, not Transport.

**Confidence:** high (90%). I did not run the DOM; this is from reading `startEdit`, `resetForm`,
and `handleSubmit`.

---

## Theories I considered and rejected

- **Storage corruption or serialization (saveExpenses/loadExpenses):** rejected. The round trip
  is a plain `JSON.stringify` / `JSON.parse`, and stored dates keep their string form. Nothing in the
  four reports needs a stored value to change.
- **Duplicate or unstable ids (generateId, logic.js:43-45) causing wrong-row edits (Symptom 2):**
  rejected. `Date.now()` plus a random suffix gives unique ids, and the test suite checks 1000
  unique ids. Symptom 2 comes from the index lookup, not from id collisions.
- **Stale cache of stored state:** rejected. `handleSubmit`, `handleListClick`, and `refresh` each
  re-read `loadExpenses()` before writing. There is no in-memory copy that goes stale.
- **Amount rounding changing values (createExpense/updateExpense rounding):** rejected. Math.round
  to cents does not explain any report. 3.50, 900, 40/45 all round correctly.
- **`updateExpense` ignoring the id (logic.js:61-81):** rejected for Symptom 2. It matches by id
  correctly. The wrong row is chosen before `updateExpense` is called.
- **`createExpense` defaulting category to 'Other' (logic.js:53):** not the cause of Symptom 4,
  since that default only applies to new expenses. The overwrite happens in the edit path.
- **`todayISO` timezone issue:** not part of any report. It is a related but separate case: the
  default date for a new expense is built from local time, so it is correct for the user. Not a
  reported symptom.

## Other observations (not reported symptoms)

- The `test.js` suite passes under TZ=America/New_York but does not test first-of-month dates, so it
  cannot catch Symptom 1. A test such as `monthOf('2026-12-01') === '2026-12'` would fail in New York.
- `handleListClick` also has `var id` read from `data-id` (app.js:212), which is used by Delete and
  would be the right key for Edit too.

---

## Round 3

Final positions. The file is the same as Round 2 apart from this section.

**S1 (monthOf parses 'YYYY-MM-DD' as UTC):** DEFEND. `new Date('2026-12-01').getMonth()` is 10 (November) in this sandbox, whose TZ is America/New_York. Fix: parse the string, e.g. `date.slice(0, 7)`, or `new Date(y, m-1, d)`.

**S2 (data-index on the unfiltered array):** DEFEND, with the S4 caveat. The lookup fix alone is not enough, as ui showed: after the S2 fix, Edit on Rent loads Rent, but Save with the form's 'Other' category writes Rent as Other. Both fixes are needed together. CONFIRM (a): both fixes are required. Fixing S2 alone moves Rent to Other, and fixing S4 alone leaves the wrong row loaded (Bus). The S2 fix should look up by `data-id`, not by index, since the id is already on the button.

**S3 (refresh passes all to category totals):** DEFEND. Pass `visible` to `calculateTotalsByCategory` (app.js:126). Ui's harness and my code trace agree.

**S4 (startEdit never sets category-input):** DEFEND. Add `document.getElementById('category-input').value = expense.category;` to `startEdit`. Confirmed by logic's and ui's stub-DOM runs. I withdrew the earlier "only sometimes" wording; the category is lost on every edit because resetForm runs after every add, save, delete and on init.

**Test-suite TZ (b):** CONFIRM ui's point. In this sandbox `echo $TZ` is `America/New_York`, and `Intl` resolves to America/New_York. So "TZ unset" is not the default here. Results (`node test.js`, run here): default env 36/0, TZ=UTC 36/0, TZ=America/New_York 36/0. The suite passes in both zones and does not catch S1 in either, because its monthOf tests use mid-month dates only.

**Recommended test to add (not applied to /home/node/app):** `monthOf('2026-12-01') === '2026-12'` and `filterByMonth` with a first-of-month date, which fails in New York today.

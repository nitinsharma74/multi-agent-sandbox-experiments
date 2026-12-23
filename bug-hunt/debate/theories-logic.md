# Theories from the logic lens (round 1)

Scope: /home/node/app (logic.js, app.js). Nothing under the app was edited. Repro script: /home/node/scratch/repro-logic.js.

## S1: "December expense shows up under November" (New York user)

- **Theory:** `ExpenseLogic.monthOf` in `/home/node/app/logic.js` (line 38-41) builds `new Date(date)` from a date-only string `'YYYY-MM-DD'`. JavaScript parses date-only ISO strings as UTC midnight, but `getFullYear()`/`getMonth()` read local time. In US Eastern (UTC-5), `2026-12-01T00:00Z` is `2026-11-30 19:00` local, so the month becomes `2026-11`. The stored date string stays `2026-12-01`, which is why the row still shows the right date.
- **Evidence:** logic.js:39-40
  ```
  var d = new Date(date);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  ```
  Run with `TZ=America/New_York`: `monthOf('2026-12-01')` returns `'2026-11'`, `monthOf('2026-12-10')` returns `'2026-12'`. `listMonths` gives `['2026-12','2026-11']`, `filterByMonth(all,'2026-12')` returns only Groceries, and `filterByMonth(all,'2026-11')` returns only Holiday gift. This matches the report exactly.
- **Also related:** `validateDate` (logic.js:18-20) uses `new Date(y, m-1, d)`, which is local time and correct. So only `monthOf` is wrong. The fix would be to parse the string with `split('-')` instead of `new Date(string)`.
- **Would disprove:** if `monthOf` gives `2026-12` under `TZ=America/New_York`. It does not, so the theory holds.
- **Confidence:** very high.
- **Why the tests miss it:** test.js runs in whatever TZ the machine uses. Under UTC every date-only parse agrees, so the suite passes (36/36 PASS here, with TZ unset).

## S2: "Editing an expense loads a different one when a month is selected"

- **Theory:** `handleListClick` in `/home/node/app/app.js` (line 215) looks up the edited row with `loadExpenses()[data-index]`. `data-index` comes from `renderList(visible)` (app.js:36, 56), which enumerates the month-FILTERED list. `loadExpenses()` returns the unfiltered storage array. So the index is the position in the filtered list but is used against the full list. With February selected, index 0 is "Rent" in the filtered list, but `stored[0]` is "Bus".
- **Evidence:** app.js:36 `expenses.forEach(function (expense, index) {`; app.js:56 `editButton.setAttribute('data-index', index);`; app.js:215 `var found = loadExpenses()[Number(target.getAttribute('data-index'))];`. Repro output: `S2 feb[0]= Rent stored[data-index 0]= Bus`.
- **Consequence:** Save then calls `updateExpense(expenses, editingId, ...)` with the Bus id, so Bus gets overwritten with Rent's form values. This matches "Bus is overwritten" in the report.
- **Would disprove:** if the edited row's `data-id` were looked up instead. Or if the index in the filtered list matched storage order. Neither holds.
- **Fix hint:** look up by `data-id` (the button already has it, and `handleListClick` reads `id` on line 212), e.g. `loadExpenses().filter(e => e.id === id)[0]`.
- **Confidence:** very high.
- **Note:** with "All months" the filtered list equals storage order, which is why Edit works there.

## S3: "Category totals don't match the total when a month is selected"

- **Theory:** `refresh()` in `/home/node/app/app.js` (line 126) calls `calculateTotalsByCategory(all)` with ALL expenses, while the Total (line 127-128) uses `visible` (month-filtered). The category lines therefore cover every month and the Total covers only the selected month.
- **Evidence:** app.js:126 `renderCategoryTotals(ExpenseLogic.calculateTotalsByCategory(all));` and app.js:128 `ExpenseLogic.formatAmount(ExpenseLogic.calculateTotal(visible))`. Repro: Housing total with all = 900 while March total = 5.5 in the fixture.
- **Would disprove:** if the category totals had been computed from `visible`. They are not.
- **Fix hint:** pass `visible` to `calculateTotalsByCategory`. Decide whether category totals should be per-month (matches the Total) or all-time, and label them consistently.
- **Confidence:** very high. The report says "Housing shows $900" which matches the code path.

## S4: "Expense moves to 'Other' when I edit only its amount"

- **Theory:** `startEdit()` in `/home/node/app/app.js` (lines 145-154) fills description, amount and date, but never sets `category-input`. The category dropdown keeps whatever it held. The last `resetForm()` set it to `'Other'` (app.js:138). When the user saves, `handleSubmit` reads `categoryInput.value` (app.js:169) and sends `'Other'` to `updateExpense`, which overwrites the category.
- **Evidence:** app.js:145-154 contains no `category-input` assignment. app.js:138 `document.getElementById('category-input').value = 'Other';` inside `resetForm()`, which runs from `init()` (app.js:242) and after each save (app.js:201). app.js:193 `category: category` sends the form value. `startEdit` takes `expense` as an argument but ignores `expense.category`.
- **Would disprove:** if `startEdit` set the category. It does not. The report also says the Transport total went to $0.00 and Other rose by 45, which matches this path.
- **Note on the report's flow:** the bug shows after any edit made after a fresh load or a previous Save, because the dropdown is always reset to 'Other'. It would also happen with the category Transport selected before a page reload.
- **Fix hint:** add `document.getElementById('category-input').value = expense.category;` to `startEdit`.
- **Confidence:** very high.

## Other symptoms I looked at

None of the four are in the report separately from the above. Nothing else in the report needed a different theory.

## Theories I considered and rejected

- **`updateExpense` rounding or date bug (logic.js:61-81):** it copies only the fields it receives and keeps the rest. It does not change the category when category is undefined. The problem in S4 is that the form sends `'Other'`, not that `updateExpense` changes it. Rejected as the root cause.
- **`createExpense` date default (logic.js:52, `todayISO`):** not involved in any symptom, since the report always gives a date.
- **`listMonths` sort (logic.js:105):** `Object.keys(seen).sort().reverse()` sorts `YYYY-MM` strings lexicographically, which is correct for that format. Rejected.
- **`filterByMonth` predicate (logic.js:94-96):** correct given `monthOf` is correct. The S1 bug is in `monthOf`, not here.
- **`calculateTotal` float rounding (logic.js:124-130):** rounds to cents. The reported amounts are small and exact, so no symptom comes from it.
- **`validateDate` (logic.js:15-23):** uses local-time construction, so it is correct. Rejected as a cause of S1.
- **`renderMonthFilter` resetting `currentMonth` (app.js:97-117):** it resets to '' when the month disappears. That can make the filter fall back to All, but it does not cause any of the four reported symptoms. Noted only.
- **`handleSubmit` `Number(amountInput.value)` (app.js:167):** fine. Amounts go through `Math.round` in `createExpense`/`updateExpense`.

## Summary

| ID | Top theory | Location | Confidence |
|---|---|---|---|
| S1 December under November | `monthOf` parses `'YYYY-MM-DD'` as UTC, then reads local month | logic.js:38-41 | very high (reproduced) |
| S2 Edit loads wrong expense | `data-index` is a filtered-list index used on unfiltered storage | app.js:36,56,215 | very high (reproduced) |
| S3 Category totals mismatch | `refresh()` passes `all` to category totals, `visible` to Total | app.js:126 vs 128 | very high |
| S4 Category reset to Other | `startEdit()` never sets `category-input` from `expense.category` | app.js:145-154 (and 138) | very high |

## Round 2 addendum (after challenges from data and ui)

- **S2 and S4 combine in the same save.** The Edit on the wrong row (Bus, index 0) loads Bus's description and amount into the form. The form category is still "Other" (from `resetForm`, not set by `startEdit`), so saving Bus writes amount 2 and category "Other". Bus's category changes from Transport to Other as well as being overwritten. Confirmed by running the real `app.js` through the stub DOM: `/home/node/scratch/s123.js` prints the stored Bus record as `{"description":"Bus","amount":2,"date":"2026-03-15","category":"Other"}`.
- **S4 confirmed by running the code**, not only by reading it. `/home/node/scratch/s4.js` adds "Bus pass" (Transport), clicks Edit, changes only the amount to 45, saves, and gets "Other $45.00". Editing with no changes also gives "Other". Confidence now about 99%.
- **S1 test gap:** `test.js` gives 36 PASS / 0 FAIL in this sandbox, whose default zone is America/New_York. ui and data also ran it under UTC with the same result. It does not catch S1 because the `monthOf` tests use mid-month dates only.

## Round 3 (final position)

Checks run: `echo $TZ` prints `America/New_York` (set in this shell). `Intl.DateTimeFormat().resolvedOptions().timeZone` prints `America/New_York` in this shell. With `env -u TZ`, the zone resolves to `UTC` (`/etc/localtime` links to `Etc/UTC`), and `monthOf('2026-12-01')` returns `2026-12`. `test.js` gives 36 passed, 0 failed under the shell's New York setting, under `env -u TZ` (UTC) and under `TZ=UTC`.

- **S1 (December under November): DEFEND.** `monthOf` in `/home/node/app/logic.js:38-41` gives `2026-11` for `2026-12-01` under America/New_York and `2026-12` under UTC. Repro: `/home/node/scratch/repro-logic.js` and `/home/node/scratch/dom-stub.js` via the real app.js.
- **Test-suite TZ claim: CHANGE (correction to my earlier note).** I wrote that the suite passed "with TZ unset", which was wrong. The shell's `TZ` variable is set to America/New_York. With it unset, the system zone is UTC. The suite passes 36/0 in both, and it misses S1 in both because the `monthOf` tests use mid-month dates only.
- **S2 (wrong row loaded on Edit): DEFEND, and CONFIRM ui's point (a).** Fixing only the lookup (by `data-id`, or indexing the filtered list) stops the wrong row from loading. It does not stop the category change on the correct row. On a correct Rent edit with only the lookup fixed, the save still writes category "Other", because `startEdit` never sets the form category (S4). So S2 and S4 must both be fixed to save an edit correctly. S2 root cause stays `/home/node/app/app.js:215`, with `data-index` set at `app.js:56`.
- **S3 (category totals): DEFEND.** `refresh()` at `/home/node/app/app.js:126` uses `all` while the Total at `app.js:128` uses `visible`. Passing `visible` makes the category lines add up to the Total, as the report asks. Repro: `/home/node/scratch/s123.js` (Housing $900.00 next to a March Total of $3.50).
- **S4 (amount-only edit saves "Other"): DEFEND.** `startEdit` at `/home/node/app/app.js:145-154` has no `category-input` assignment, and `resetForm` at `app.js:138` sets it to "Other". Repro: `/home/node/scratch/s4.js` (Transport becomes Other $45.00). Fix: set `category-input` from `expense.category` in `startEdit`.

Confidence: S1 very high, S2 very high, S3 very high, S4 about 99%.

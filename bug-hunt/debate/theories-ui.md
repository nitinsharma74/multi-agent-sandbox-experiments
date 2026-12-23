# Theories from teammate "ui" (events, forms, rendering)

Scratch repro: /home/node/scratch/repro.js (run with `TZ=America/New_York node repro.js` and `TZ=UTC node repro.js`). Nothing under /home/node/app was edited.

## Symptom 1: December expense shows under November (time zone)

- **Theory:** `ExpenseLogic.monthOf` in `/home/node/app/logic.js:38-41` parses a date-only string with `new Date(date)`. Per the ECMAScript spec, `'YYYY-MM-DD'` is parsed as UTC midnight. In a UTC-negative zone (New York), local `getMonth()` then returns the previous day's month. So `2026-12-01` becomes `2026-11`. `listMonths` (line 100-106) and `filterByMonth` (line 90-97) both use `monthOf`, so the dropdown offers 2026-11 and the filter puts the row there. The row text is still `expense.date` (app.js:47), which is why it shows 2026-12-01.
- **Evidence:**
  ```
  logic.js:39  var d = new Date(date);
  logic.js:40  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  ```
  Repro output, TZ=America/New_York: `monthOf(2026-12-01)= 2026-11`, `listMonths [ '2026-12', '2026-11' ]`, filter 2026-12 -> `[ 'Groceries' ]`, filter 2026-11 -> `[ 'Holiday gift' ]`. Same script with TZ=UTC: `monthOf(2026-12-01)= 2026-12`, filter 2026-12 -> both expenses. This matches the report exactly.
- **Would be disproved by:** the bug occurring in UTC, or `monthOf` returning the right month in New York.
- **Fix direction (not applied):** parse the string by splitting on `-`, e.g. `var p = date.split('-'); return p[0] + '-' + p[1];`, or `new Date(y, m-1, d)`. The month is a string prefix, so slicing `date.slice(0, 7)` is enough.
- **Why tests miss it:** `test.js:171-174` only checks mid-month dates (`2026-03-15`, `2025-12-31`), which stay in the right month in any zone. Nothing tests the 1st of a month.
- **Confidence:** very high (95%).

## Symptom 2: Edit loads a different expense when a month is selected (index mismatch)

- **Theory:** `renderList` (app.js:32-70) renders the *filtered* list and stores the position within that filtered array in `data-index` (app.js:56). `handleListClick` (app.js:214-215) then reads `loadExpenses()[index]`, which indexes the *full, unfiltered* array. With Feb selected, Rent is index 0 in the filtered list, but index 0 in the full list is Bus. Save then calls `updateExpense(expenses, editingId, ...)` where `editingId` is Bus's id (set from `found.id`, app.js:146), so the Bus record is overwritten with the form values (Bus/2 is what the user typed, and Rent is untouched).
- **Evidence:**
  ```
  app.js:36   expenses.forEach(function (expense, index) {   // index from the filtered array
  app.js:56   editButton.setAttribute('data-index', index);
  app.js:215  var found = loadExpenses()[Number(target.getAttribute('data-index'))];  // full array
  ```
  Repro: `Feb visible index0 = Rent | all[0] = Bus`.
- **Would be disproved by:** the Edit button using `data-id` lookup and still loading the wrong row, or `data-index` matching the full array in all cases.
- **Fix direction (not applied):** in `handleListClick`, find the expense by `target.getAttribute('data-id')` in `loadExpenses()`; drop `data-index`.
- **Confidence:** very high (95%). It also explains "All months works fine", since filtered and full indexes match when no filter is set.

## Symptom 3: Category totals don't match the Total when a month is selected

- **Theory:** `refresh()` (app.js:120-130) computes the total from `visible` (filtered, line 127-128) but passes `all` to `calculateTotalsByCategory` (line 126). So the per-category lines are always for all months.
- **Evidence:**
  ```
  app.js:126  renderCategoryTotals(ExpenseLogic.calculateTotalsByCategory(all));
  app.js:128  ExpenseLogic.formatAmount(ExpenseLogic.calculateTotal(visible));
  ```
  Repro: `March total 5.5 Housing (all) 900 Housing (visible) 0`. The report shows the Total at $3.50 and Housing at $900.00, which matches the "all" path. (The repro's March total is 5.5 because it adds Bus 2 + Coffee 3.5, but the bug report's data is Rent + Coffee only. The logic is the same.)
- **Would be disproved by:** `calculateTotalsByCategory` receiving the filtered list and still showing 900 for Housing.
- **Fix direction (not applied):** `renderCategoryTotals(ExpenseLogic.calculateTotalsByCategory(visible))`. Check that the design wants category totals to follow the filter. The report's wording ("the category lines don't add up to the Total") says yes.
- **Confidence:** very high (95%).

## Symptom 4: Editing only the amount moves the expense to "Other"

- **Theory:** `startEdit` (app.js:145-154) fills description, amount and date, but never sets `category-input`. The select keeps whatever value `resetForm` last left in it, which is `'Other'` (app.js:138). `handleSubmit` reads `categoryInput.value` (app.js:169) and passes it to `updateExpense`, which overwrites `category` (logic.js:76-78). So any edit saves `'Other'` unless the user happens to re-select the category.
- **Evidence:**
  ```
  app.js:145-154  startEdit: sets description-input, amount-input, date-input. No category-input line.
  app.js:138      document.getElementById('category-input').value = 'Other';   // resetForm
  app.js:169      var category = categoryInput.value;
  app.js:189-194  updateExpense(expenses, editingId, { ..., category: category })
  ```
  Repro: `after amount-only edit with form category Other: Other 45`.
- **Would be disproved by:** the form showing the expense's category in the select after Edit, or the saved row keeping "Transport".
- **Fix direction (not applied):** in `startEdit`, add `document.getElementById('category-input').value = expense.category;`.
- **Secondary note (corrected per logic's challenge):** the form is reset to 'Other' after every add, save, delete and init, so the leaked value is in practice always 'Other'. It only differs if the user changes the dropdown by hand before clicking Edit. Fixing `startEdit` covers both cases.
- **Confidence:** very high (95%).

## Theories I considered and rejected

- **`updateExpense` ignores the amount change or mis-rounds (logic.js:61-81):** Rejected. The `!== undefined` checks work, and the amount is rounded correctly. Symptom 4 is about category, not amount.
- **`handleSubmit` validation / `validateDate` causing the wrong date or month (logic.js:15-23, app.js:157-204):** Rejected as a cause of Symptom 1. `validateDate` builds `new Date(parts[0], parts[1]-1, parts[2])` in *local* time, so it's correct. The stored string is unchanged (`dateInput.value`), and the row still says 2026-12-01 as reported.
- **`createExpense` altering the date (logic.js:47-55):** Rejected. It stores `date` as the string given, with no conversion.
- **`todayISO` as the cause of the bad month (logic.js:30-35):** Rejected. It is local-time based and correct. It is not used in the reported steps, which set the date explicitly.
- **`handleListClick` `event.target` being a child element (e.g. a span):** Rejected as a cause. Only the buttons have a `data-id`/class, and the target is the button itself in these steps.
- **`renderMonthFilter` resetting `currentMonth` (app.js:97-117):** Checked. It resets to '' only if the month has disappeared, and that does not happen in the reported steps. Not a cause, but note that the bug-1 month list would also change under the fix.
- **`deleteExpense` / delete flow and the `editingId === id` check (app.js:222-228):** Not reported. The `id` is a string on both sides, so the compare works. Not a cause of any symptom.
- **`calculateTotalsByCategory` unknown-category fallback (logic.js:115):** Rejected. Categories in the reports are all valid; the fallback is harmless.
- **`generateId` collisions:** Rejected. Date plus 8 random base-36 characters is effectively unique for this data size, and no symptom relates to it.
- **`localStorage` read/write race or stale `expenses` on save:** Rejected. `handleSubmit` and `handleListClick` each reload from storage before writing; no stale copy is used.

## Summary per symptom (top theory)

1. December under November: `monthOf` in logic.js:39 uses `new Date('YYYY-MM-DD')`, which parses as UTC, so New York shifts the 1st to the previous month. Confidence 95%.
2. Edit loads wrong expense: `handleListClick` at app.js:215 uses a filtered-list index to index the full array. Confidence 95%.
3. Category totals mismatch: `refresh()` at app.js:126 passes `all` instead of `visible`. Confidence 95%.
4. Amount edit moves to Other: `startEdit` at app.js:145-154 never sets `category-input`, so `resetForm`'s 'Other' is saved. Confidence 95%.

The four symptoms have four separate causes. They are not one bug.

## Round 3

Position per symptom, after reading the Round 2 messages and the updated data and logic files.

- **S1 (December under November): DEFEND.** `monthOf` at `/home/node/app/logic.js:39` parses `'YYYY-MM-DD'` with `new Date(date)`, which is UTC midnight, then reads the local month. Repro: `TZ=America/New_York`: `monthOf('2026-12-01')` = `2026-11`, `monthOf('2026-03-01')` = `2026-02`, `monthOf('2026-08-01')` = `2026-07`. Under `TZ=UTC` all three are correct. Data and logic agree.

- **S2 (Edit loads wrong row): DEFEND, with the fix changed to lookup by id.** The index mismatch at `app.js:56` and `app.js:215` is the root cause of the wrong row. I hold it as a standalone root cause: fixing it alone removes the wrong-row load (verified: `app-fixA-byid.js` and `app-fixB-visibleindex.js` both load Rent with 900 when Feb is selected). Data's fix (look up by `data-id`) is the better one to ship, because it removes the coupling between the rendered index and storage. Logic's filter-then-index fix also works, but it has to keep the filter in sync with `refresh()`. Fixing S2 alone is not enough for the user's flow: the save then writes "Other" (S4). So the combined fix is needed, as the team already agreed.

- **S3 (category totals): DEFEND.** `app.js:126` passes `all`, `app.js:128` passes `visible`. The report says the category lines should add up to the Total, which only holds when both use `visible`. Logic's note that the design could also choose all-time totals is fair. The report's wording points to `visible`, so I keep that as the recommended fix. The team should confirm with the user.

- **S4 (amount-only edit becomes Other): DEFEND, with the note corrected.** `startEdit` (`app.js:145-154`) never sets `category-input`. Verified in the stub DOM: Bus pass (Transport), Edit, amount to 45, save gives `Other`. The leak is always 'Other' in practice, since the form is reset after every add, save, delete and init. I already corrected the secondary note in the earlier round.

- **(b) test.js and S1 reconciliation.** The suite gives `36 passed, 0 failed` under both `TZ=UTC` and `TZ=America/New_York` (I re-ran both just now). Its `monthOf` tests use mid-month dates (`2026-03-15`, `2025-12-31`), so they are correct in every zone and cannot detect S1. Correction: the shell exports TZ=America/New_York, but with TZ unset (`env -u TZ`) the zone is UTC (/etc/localtime links to Etc/UTC). My earlier statement that "TZ unset" means New York was wrong. Logic's Round 1 "TZ unset = UTC" is right. Passing in New York does not contradict S1. The test simply lacks a first-of-month case. A test such as `monthOf('2026-12-01') === '2026-12'` would fail under New York and pass under UTC, which is what exposes the bug.

- **Dropped:** nothing. No theory was dropped in Round 3.

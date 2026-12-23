# Answers

Each bug was checked by running the app in jsdom (outside the app folder) and reproducing the steps in BUGS.md. The test suite (`npm test`, 36 tests) passes with all bugs in place, in UTC, America/New_York, America/Los_Angeles, Asia/Kolkata and Europe/London.

## 1. December expense shows under November

- **File:** `logic.js`
- **Function:** `ExpenseLogic.monthOf`
- **Cause:** `monthOf` builds a `Date` from the `'YYYY-MM-DD'` string. A date-only string is parsed as midnight UTC, but `getMonth()` and `getFullYear()` read the value in local time. In any time zone behind UTC (e.g. New York), 1 December 00:00 UTC is 30 November locally, so the expense is filed under `2026-11`. The Month dropdown (`listMonths`) and the filter (`filterByMonth`) both use `monthOf`, so the expense disappears from December and appears in November. The row's own date text is taken straight from the stored string, so it still reads 2026-12-01, which is why the problem looks like a filter problem.
- **Symptom:** In a western time zone, expenses dated the 1st of a month are listed under the previous month. Reproduced: December shows only "Groceries"; November shows "Holiday gift".
- **Fix:** Take the month from the string itself: `return String(date).slice(0, 7);`. This does not depend on the time zone.

## 2. Edit loads a different expense when a month is selected

- **Files:** `app.js`
- **Functions:** `renderList` (sets `data-index` on the Edit button), `handleListClick` (looks the expense up by that index), and `refresh` (passes the filtered list to `renderList`).
- **Cause:** `renderList` receives the already-filtered list, so `index` is the position within the visible rows. `handleListClick` then uses that position to index into the full, unfiltered list from `loadExpenses()`. With All months selected the two lists match, so it works. With a month selected, the positions differ, and Edit loads whatever expense sits at that position in the full list.
- **Symptom:** With February selected, the only visible row is "Rent", but Edit fills the form with "Bus" and $2.00. Saving overwrites "Bus". The form looks like it has the wrong amount, so the problem appears to be in the form, not in the list.
- **Fix:** Look the expense up by its id, as Delete already does: `loadExpenses().filter(function (e) { return e.id === id; })[0]`, and remove the `data-index` attribute.

## 3. Category totals ignore the selected month

- **File:** `app.js`
- **Function:** `refresh`
- **Cause:** `refresh` computes the Total from `visible` (the filtered list), but passes `all` (every expense) to `calculateTotalsByCategory` for the category breakdown. The two displays therefore use different data sets.
- **Symptom:** With March selected, the Total reads $3.50 while the Housing line shows $900.00 from February. The category lines do not add up to the Total. The bottom Total looks wrong, but the category list is the part that is wrong.
- **Fix:** Pass `visible` to `calculateTotalsByCategory`: `renderCategoryTotals(ExpenseLogic.calculateTotalsByCategory(visible));`.

## 4. Editing only the amount changes the category to Other

- **File:** `app.js`
- **Functions:** `startEdit` (fills the form) and `handleSubmit` (reads the form and saves it).
- **Cause:** `startEdit` fills description, amount and date, but never sets the category dropdown. The dropdown keeps whatever it held before. Every add and every cancel calls `resetForm`, which sets it to "Other", so `handleSubmit` saves "Other" in place of the expense's real category.
- **Symptom:** After editing "Bus pass" (Transport) and changing only the amount, the row shows "Other". The Transport total drops to $0.00 and Other rises by $45.00. The category totals look wrong, but the bug is in the edit form.
- **Fix:** In `startEdit`, add `document.getElementById('category-input').value = expense.category;`.

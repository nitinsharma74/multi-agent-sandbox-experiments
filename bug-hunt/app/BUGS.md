# Bug reports

## December expense shows up under November

I'm in New York. I added an expense dated 1 December 2026 ("Holiday gift", $50.00, Entertainment) and another dated 10 December 2026 ("Groceries", $20.00, Food). When I pick December in the Month filter, the Holiday gift expense is missing, and only Groceries is listed. When I pick November, the Holiday gift expense shows up there instead. The date on the row still says 2026-12-01.

Steps to reproduce:
1. Set the computer's time zone to US Eastern (New York).
2. Open the app with empty storage.
3. Add "Holiday gift", amount 50, date 2026-12-01, category Entertainment.
4. Add "Groceries", amount 20, date 2026-12-10, category Food.
5. Open the Month dropdown and choose the December entry (2026-12).
6. Observe: only "Groceries" is listed.
7. Choose the November entry (2026-11) from the dropdown.
8. Observe: "Holiday gift" is listed under November, although its date is 2026-12-01.

## Editing an expense loads a different one when a month is selected

When I select February in the Month filter, there's only one expense listed: "Rent", $900.00. When I click Edit on Rent, the form fills in with "Bus" and $2.00. I didn't touch the form. If I save, the Bus expense is overwritten and Rent stays as it was. Clicking Edit with All months selected works fine.

Steps to reproduce:
1. Open the app with empty storage.
2. Add "Bus", amount 2, date 2026-03-15, category Transport.
3. Add "Rent", amount 900, date 2026-02-15, category Housing.
4. Add "Coffee", amount 3.50, date 2026-03-10, category Food.
5. Choose February (2026-02) in the Month filter. Only "Rent" is listed.
6. Click Edit on the "Rent" row.
7. Observe: the form shows description "Bus" and amount 2.

## Category totals don't match the total when a month is selected

I have Rent ($900.00, Housing, dated 15 February) and Coffee ($3.50, Food, dated 10 March). I select March. The Total at the bottom says $3.50, which is right for March, but the Housing line in "Totals by category" still shows $900.00. The category lines don't add up to the Total.

Steps to reproduce:
1. Open the app with empty storage.
2. Add "Rent", amount 900, date 2026-02-15, category Housing.
3. Add "Coffee", amount 3.50, date 2026-03-10, category Food.
4. Choose March (2026-03) in the Month filter.
5. Observe: the Total shows $3.50.
6. Observe: under "Totals by category", Housing shows $900.00.

## Expense moves to "Other" when I edit only its amount

I added "Bus pass" for $40.00 in the Transport category. Later I edited it to change only the amount to $45.00 and saved. It now appears with the category "Other", and the Transport total dropped to $0.00 while Other went up by $45.00. I never changed the category.

Steps to reproduce:
1. Open the app with empty storage.
2. Add "Bus pass", amount 40, date 2026-03-05, category Transport. Check that the row shows "Transport".
3. Click Edit on the "Bus pass" row.
4. Change the amount to 45. Leave the category as it was.
5. Click "Save changes".
6. Observe: the row now shows "Other" instead of "Transport".
7. Observe: under "Totals by category", Transport shows $0.00 and Other shows $45.00.

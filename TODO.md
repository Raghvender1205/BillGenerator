 # RentFlow TODO

## Release checks

- [ ] Review onboarding, saved landlords and tenants, and the compact charge editor locally.
- [ ] Push the reviewed changes to trigger the migration and Vercel deployment workflow.
- [ ] Verify signup, email confirmation, onboarding, and PDF generation in production.

## Billing period

- [ ] Add an explicit billing month or date range, separate from the payment due date.
- [ ] Include the billing period in the editor, preview, PDF, and invoice history.
- [ ] Allow history to be filtered by billing period.

## Payment tracking

- [ ] Track unpaid, partially paid, and paid invoices.
- [ ] Record payment amounts and dates, and calculate the outstanding balance.
- [ ] Show payment status and balance in invoice history.

## Repeat a previous bill

- [ ] Create a new bill from a previous month's invoice.
- [ ] Reuse people, property, and charges while assigning a new invoice number and billing period.
- [ ] Ask for fresh usage on unit-based charges before completing the new bill.
- [ ] Preserve the original invoice and its saved rates and amounts.

## Meter readings

- [ ] Optionally calculate usage from previous and current meter readings.
- [ ] Apply the saved per-unit rate and allow a bill-only override.
- [ ] Validate readings and show the usage calculation in the preview and PDF.

## Properties

- [ ] Save rental properties and link them to landlords and tenants.
- [ ] Support default charges and rates for each property.
- [ ] Prefill the linked people, address, and charges when a property is selected.

## Stats and monthly trends

- [ ] Add a stats page for signed-in users.
- [ ] Group saved invoices by billing period, using the explicit billing period rather than creation or due dates.
- [ ] Let users choose an aspect to explore: total billed, rent, discounts, or an individual charge such as electricity or water.
- [ ] Show monthly totals and month-over-month changes for the selected aspect.
- [ ] For unit-based charges, show usage, effective rate, and billed amount separately so users can distinguish increased usage from rate changes.
- [ ] Show charge breakdowns and trends over a selected date range.
- [ ] Add property and tenant filters when property support is available.
- [ ] Add collected payments and outstanding balances when payment tracking is available; keep them distinct from amounts billed.
- [ ] Use saved invoice snapshots so later changes to default rates do not rewrite historical statistics.
- [ ] Define how duplicate bills, missing months, and incomplete periods are handled; show missing data clearly.
- [ ] Provide accessible charts with a table alternative, clear units, and useful empty states on desktop and mobile.
- [ ] Let users open the invoices behind a monthly total.

## Suggested order

1. Finish release checks.
2. Add billing periods and payment tracking.
3. Build the initial stats page using billing periods and saved invoice amounts.
4. Add repeat billing and meter readings.
5. Add properties, then extend stats with property filters.

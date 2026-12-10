# spec.md: WHAT we are building

## Goal
Provide a simple, single-page web app for a small shopkeeper in Karachi to track customer udhaar (credit) and payments digitally, replacing error-prone paper khata books so the shopkeeper always knows who owes how much.

## Features
- **Add a customer**: Record customer name, phone number, and udhaar limit (in whole rupees).
- **Add udhaar**: Record a credit amount (whole rupees) and date for an existing customer.
- **Receive a payment**: Record a payment amount (whole rupees) and date from an existing customer.
- **Customer balance list**: Display every customer with their name, phone number, udhaar limit, and current balance.
- **Automatic persistence**: Save all customers and transactions in the browser so data remains after refreshing the page.

## Rules
- **R1**: A customer requires a non-empty `name`, a non-empty `phone` number, and an udhaar `limit` (whole rupees, integer > 0). Two customers cannot have the same phone number.
- **R2**: Udhaar and payment `amount`s must be whole rupees (integer > 0). Zero, negative numbers, decimals, and non-numeric values are refused.
- **R3**: Balance = sum of all udhaar minus sum of all payments for that customer. Each customer has a separate balance (starting at `0`).
- **R4**: New udhaar cannot take a customer's balance above their udhaar `limit` (`balance + amount <= limit`). Exactly at the limit is allowed.
- **R5**: A payment cannot be more than the customer's current balance (`amount <= balance`).
- **R6**: If any action is refused, nothing in the state or saved data changes, and the page displays a clear error message explaining why.
- **R7**: All saved data persists across page refreshes using `localStorage`.

## Edge cases
- **Whitespace-only inputs**: Trimmed `name` or `phone` that becomes empty is refused (R1).
- **Duplicate phone with surrounding spaces**: Phone numbers are trimmed before checking uniqueness so `" 0300-1 "` matches `"0300-1"` (R1).
- **Unknown customer**: Adding udhaar or a payment for a phone number that does not exist is refused without changing state (R6). `getBalance(unknownPhone)` returns `0`.
- **Non-integer or invalid numbers**: Decimals (e.g., `100.5`), `0`, negative numbers, `NaN`, or empty values for `limit` or `amount` are refused (R1, R2).
- **Missing date**: If a date is not provided in the UI, default to today's date (`YYYY-MM-DD`).
- **Corrupted `localStorage` data**: If saved JSON in `localStorage` is invalid or missing expected fields, the app safely falls back to an empty khata instead of crashing.
- **Special characters in names**: Customer names are rendered safely as text (never raw HTML) to prevent layout breakage or XSS.

## Not included
- User login or authentication
- Online payment processing
- SMS or WhatsApp notifications
- Backend server or external database

## Change log
- Version 1: Initial specification from `client-brief.md` and `AGENTS.md`.

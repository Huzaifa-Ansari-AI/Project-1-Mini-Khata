# plan.md: HOW we will build it

## Files
- `logic.js`: Pure business logic and state management (`createKhata(savedData)`). Does not touch the DOM or `localStorage`. Loaded with a normal `<script src="logic.js"></script>` tag.
- `ui.js`: Connects `index.html` to `logic.js`. Handles form submissions, renders the customer list and balances, displays clear success/error messages (R6), and loads/saves data via `localStorage` (R7). Loaded with a normal `<script src="ui.js"></script>` tag.
- `index.html`: Single-page UI with embedded CSS, forms for Add Customer, Add Udhaar, and Receive Payment, a message banner, and a table showing every customer and their balance.
- `tests.js`: Keeps T1–T8 unchanged; additional edge-case tests may be appended at the bottom.

## Data
Saved in `localStorage` under the key `"mini-khata-data"` as JSON:
```json
{
  "customers": {
    "0300-1": { "name": "Ahmed", "phone": "0300-1", "limit": 5000 }
  },
  "transactions": [
    { "type": "udhaar", "phone": "0300-1", "amount": 1500, "date": "2026-12-01" },
    { "type": "payment", "phone": "0300-1", "amount": 500, "date": "2026-12-02" }
  ]
}
```
- `customers`: Object keyed by trimmed `phone` string for O(1) duplicate checks and lookups.
- `transactions`: Array of udhaar and payment records with `type` (`"udhaar"` or `"payment"`), `phone`, `amount`, and `date`.

## Functions
In `logic.js` (`createKhata(savedData)` returns these 5 methods):
- `addCustomer({ name, phone, limit })` — **R1, R6**: Validates non-empty trimmed `name` & `phone`, positive integer `limit`, and unique `phone`. Returns `{ ok: true }` or `{ ok: false, error }`.
- `addUdhaar(phone, amount, date)` — **R2, R3, R4, R6**: Validates customer exists, `amount` is a positive integer, and `getBalance(phone) + amount <= limit`. Appends transaction and returns `{ ok: true }` or `{ ok: false, error }`.
- `addPayment(phone, amount, date)` — **R2, R3, R5, R6**: Validates customer exists, `amount` is a positive integer, and `amount <= getBalance(phone)`. Appends transaction and returns `{ ok: true }` or `{ ok: false, error }`.
- `getBalance(phone)` — **R3**: Sums all `udhaar` minus all `payment` amounts for `phone` (returns `0` if none or unknown).
- `getData()` — **R7**: Returns a deep copy of `{ customers, transactions }` suitable for `JSON.stringify` and passing back into `createKhata(savedData)`.

In `ui.js`:
- `loadKhata()`: Safely reads and parses `"mini-khata-data"` from `localStorage` and initializes `createKhata(savedData)`.
- `saveKhata()`: Writes `JSON.stringify(khata.getData())` to `localStorage`.
- `renderCustomers()`: Renders all customers, their phone, limit, and current balance using safe DOM methods (`textContent`), and updates customer `<select>` dropdowns in the udhaar/payment forms.
- `showMessage(text, isError)`: Displays feedback in the page's status banner.

## How we will test
1. Open `tests.html` in a browser and confirm all 8 given tests (T1–T8) pass in green.
2. Add unit tests at the bottom of `tests.js` for edge cases (decimal amounts, unknown customer, `getData()`/`createKhata(savedData)` persistence round-trip) and verify all pass.
3. Manually test `index.html` in a browser: add customers, record udhaar/payments, trigger each refused rule (R1–R5) to verify R6 messages and unchanged balances, and refresh the page to verify R7 persistence.

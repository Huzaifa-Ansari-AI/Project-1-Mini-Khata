# tasks.md: small steps in order

- [x] Task 1 (R1, R6): Implement `createKhata(savedData)`, `getData()`, and `addCustomer({ name, phone, limit })` in `logic.js`. Check: T3 passes in `tests.html`, and invalid/duplicate customer inputs return `{ ok: false, error }` without changing state.
- [x] Task 2 (R2, R3, R4, R6): Implement `getBalance(phone)` and `addUdhaar(phone, amount, date)` in `logic.js`. Check: T1, T4, T5, T6, and T8 pass in `tests.html`.
- [x] Task 3 (R2, R3, R5, R6): Implement `addPayment(phone, amount, date)` in `logic.js`. Check: T2 and T7 pass in `tests.html` (all 8 given tests T1–T8 are green).
- [x] Task 4 (R1–R6): Build `index.html` with clean HTML/CSS, forms for Add Customer, Add Udhaar, and Receive Payment, a message area, and a customer balance table. Check: Opening `index.html` in a browser shows the layout cleanly with no console errors.
- [x] Task 5 (R1–R7): Create `ui.js` to connect `index.html` to `logic.js`, display clear error/success messages, update the customer balance table safely, and save/load state via `localStorage`. Check: All features work in `index.html`, refused actions show clear messages without changing data, and data persists after a page refresh.
- [x] Task 6 (R1–R7): Add extra edge-case tests (decimals, unknown phone, `getData()` persistence round-trip) at the bottom of `tests.js` and run full verification on `tests.html` and `index.html`. Check: All tests in `tests.html` pass and all manual flows in `index.html` work end-to-end.

# plan.md: HOW we will build it

## Files
- `index.html` — the page: forms plus the customer card list container. Loads `logic.js` and then `ui.js` with normal script tags.
- `logic.js` — rules only; no page access and no localStorage. Holds customers/transactions and validation.
- `ui.js` — reads form inputs, calls `logic.js`, renders cards/history, shows messages, and saves/loads localStorage.
- `styles.css` — card layout and simple styling (new file). If you prefer no new file, put these styles in a `<style>` block in `index.html`; choose this in Task 7.
- Do not change `test-tool.js`, `tests.html`, or T1–T8 in `tests.js`.

## Data
- localStorage key: `miniKhataData` (proposed; one key for the whole app).
- Shape returned by `getData()` and saved to localStorage:
```json
{
  "customers": [
    {
      "name": "Ahmed",
      "phone": "0300-1",
      "limit": 5000,
      "transactions": [
        { "type": "udhaar", "amount": 1500, "date": "2026-12-01" },
        { "type": "payment", "amount": 500, "date": "2026-12-02" }
      ]
    }
  ]
}
```
- Balance is not stored; it is computed from `transactions` (R3).
- `createKhata(savedData)` uses this shape. If `savedData` is missing or invalid, it starts empty and does not crash.
- `getData()` returns a copy in this shape for saving.
- This shape does not conflict with T1–T8 (they use the functions but not `getData`). If tests ever need a different shape, update them only after explicit approval.

## Functions
- `createKhata(savedData)` — builds state; loads `savedData` if present (R7).
- `addCustomer({ name, phone, limit })` — R1, R6. Checks name, phone, whole limit > 0, and duplicate phone (safe message). Returns `{ ok: true }` or `{ ok: false, error: "clear message" }`.
- `addUdhaar(phone, amount, date)` — R2, R4, R6. Checks amount and date, customer exists, and limit. Returns the result shape.
- `addPayment(phone, amount, date)` — R2, R5, R6. Checks amount and date, customer exists, and balance. Returns the result shape.
- `updateCustomer(phone, { name, limit })` — proposed addition for editing (R1, R4, R6). Phone is not changed. Refuses empty name, bad limit, or limit below current balance. Returns the result shape. Needs your OK because it is not in the original AGENTS list.
- `getBalance(phone)` — R3. Returns a number; 0 if not found.
- `getData()` — R7. Returns the saveable object above.
- `ui.js` calls only these functions; it never applies rules itself.

## How we will test
- Open `tests.html` and confirm T1–T8 pass unchanged.
- Run the manual checks for each task (listed in `tasks.md`).
- Add new tests only at the bottom of `tests.js` (T9+) after you approve; do not edit T1–T8.
- Test privacy wording by adding a duplicate customer and checking the message does not say "phone number already exists" and does not show other customers' data.
- Test R7 by adding data, refreshing, and checking cards, balances, and history are still there.

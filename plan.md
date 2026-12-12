# plan.md: HOW we will build it

## Files
- `index.html` — the page. Contains the tab buttons, the three form panels, the customer card list container, and the Edit popup container. Loads `logic.js` and then `ui.js` with normal script tags.
- `index.html` layout details:
  - Three tabs: **Add customer**, **Add udhaar**, **Receive payment**. Add customer is active by default. The tabs stay horizontal.
  - Only the active form panel is visible; the other two are hidden.
  - Inside each form panel, fields are stacked vertically (one label + input per row) using the `.row` container.
  - Customer cards appear below the tabs, newest added first. Cards are stacked vertically, one per row (`.cards` uses `flex-direction:column`).
  - A closed card shows only name, phone, and balance, on one horizontal line.
  - There is no `Complete history` button. Clicking the card itself toggles it open/closed. Multiple cards may be open.
  - An open card shows limit, full history (newest first), and an Edit button.
  - The Edit button opens a popup box with name and limit inputs, phone shown read-only, and Save/Cancel buttons.
- `logic.js` — rules only; no page access and no localStorage. Holds customers/transactions and validation.
- `ui.js` — tab switching, form handling, rendering cards, open/close state, the Edit popup, messages, and localStorage load/save.
- `styles.css` — tab bar, form cards, customer cards, history list, popup overlay, and responsive styles.
- Do not change `test-tool.js`, `tests.html`, or T1–T8 in `tests.js`.

## Data
- localStorage key: `miniKhataData` (one key for the whole app).
- Shape returned by `getData()` and saved to localStorage:
```json
{
  "customers": [
    {
      "name": "Ahmed",
      "phone": "03001234567",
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
- Old saved phone values are cleaned by removing non-digits; only results that are exactly 11 digits are loaded. This helps customers saved by the earlier version with dashes/spaces.
- `getData()` returns a copy in this shape for saving.
- The stored array keeps insertion order. `ui.js` reverses it for display so newest added appears first; no extra timestamp is needed.
- This shape does not conflict with T1–T8 (they use the functions but not `getData`). If tests ever need a different shape, update them only after explicit approval.

## Functions
- `createKhata(savedData)` — builds state; loads `savedData` if present (R7).
- `addCustomer({ name, phone, limit })` — R1, R6. Checks name, phone is exactly 11 digits (0-9 only, no dashes/spaces), whole limit > 0, and duplicate phone (safe message). Returns `{ ok: true }` or `{ ok: false, error: "clear message" }`.
- `addUdhaar(phone, amount, date)` — R2, R4, R6. Finds the customer by phone; if not found returns `{ ok: false, error: "Customer not found." }`. Then checks amount and date, and the limit. Returns the result shape.
- `addPayment(phone, amount, date)` — R2, R5, R6. Finds the customer by phone; if not found returns `{ ok: false, error: "Customer not found." }`. Then checks amount and date, and the balance. Returns the result shape.
- `updateCustomer(phone, { name, limit })` — R1, R4, R6. Phone is not changed. Refuses empty name, bad limit, or limit below current balance. Validates everything before changing anything. Returns the result shape.
- `getBalance(phone)` — R3. Returns a number; 0 if not found.
- `getData()` — R7. Returns the saveable object above.
- `ui.js` calls only these functions; it never applies rules itself.
- UI-only state (not saved in localStorage): active tab, which customer cards are open, and the Edit popup target.

## How we will test
- Open `tests.html` and confirm T1–T8 pass unchanged.
- Run the manual checks for each task (listed in `tasks.md`).
- Add new tests only at the bottom of `tests.js` (T9+) after you approve; do not edit T1–T8.
- Test phone format: try `0300-1`, `0300 1234567`, and a 10-digit number (all refused); try `03001234567` (accepted).
- Test lookup: add udhaar/payment with an unknown 11-digit phone and confirm "Customer not found." with no change.
- Test privacy wording by adding a duplicate customer and checking the message does not say "phone number already exists" and does not show other customers' data.
- Test tabs: Add customer is active first; clicking each tab shows only that form; typed values in other forms are not cleared.
- Test customer cards: newest added first; closed card shows name/phone/balance on one line and hides limit/history; clicking the card opens limit + history + Edit; clicking again closes it; clicking Edit does not toggle the card.
- Test history order: latest udhaar/payment appears first in an open card.
- Test Edit popup: opens from Edit; phone is read-only; Cancel/outside click closes with no change; Save updates name/limit; invalid limit (below balance, zero, non-whole) shows a clear message and changes nothing.
- Test R7 by adding data, refreshing, and checking cards, balances, and history are still there.

# tasks.md: small steps in order

Write 5 to 8 tasks. Each one needs its rule numbers and a check.

- [ ] Task 1 (R7): In `logic.js`, set up the in-memory state and `createKhata(savedData)` / `getData()` with the agreed shape. Check: `createKhata()` starts empty; `createKhata(savedData)` loads it; `getData()` returns the same shape.
- [ ] Task 2 (R1, R6): Add `addCustomer` validation (name, phone, whole limit > 0, duplicate phone with a safe message). Check: a valid add works; a duplicate is refused with a safe message; bad fields are refused; nothing changes on refusal.
- [ ] Task 3 (R2, R4, R6): Add `addUdhaar` (amount/date validation, customer exists, limit rule). Check: T1, T4, T5, T6 pass; an invalid date is refused.
- [ ] Task 4 (R2, R5, R6): Add `addPayment` (amount/date validation, customer exists, cannot exceed balance). Check: T2, T7 pass; an invalid date is refused; a refusal keeps the balance the same.
- [ ] Task 5 (R3): Add `getBalance` and keep balances separate. Check: T8 passes; an unknown phone returns 0.
- [ ] Task 6 (R1, R4, R6): Add `updateCustomer` for name/limit only; refuse a limit below balance and invalid values. Check: name and limit change; phone cannot change; a limit below balance is refused with no change.
- [ ] Task 7 (R7, R1–R5): Build `index.html` cards + `ui.js` forms, history, messages, and localStorage load/save. Check: add customer/udhaar/payment from the UI; cards show name/phone/limit/balance/history; refresh keeps everything.
- [ ] Task 8 (R1–R7): Full manual pass + run `tests.html`. Check: T1–T8 pass; the duplicate message stays private; invalid inputs show clear messages; history persists; no console errors.
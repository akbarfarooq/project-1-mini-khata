# spec.md: WHAT we are building

## Goal
Mini Khata replaces a paper khata for a small shop in Karachi. It shows who owes how much on one simple page that works in the browser.

## Features
- Add a customer with name, phone, and udhaar limit. The phone must be exactly 11 digits (no dashes or spaces).
- Add udhaar (credit) for a customer.
- Receive a payment from a customer.
- Show the three actions as three tabs at the top: **Add customer**, **Add udhaar**, **Receive payment**. Only the selected form is visible; Add customer is selected by default.
- Inside each form, the input fields are stacked vertically (label above its input, one field per row), not placed side by side.
- Show every customer as a card below the tabs, newest added first. Cards are stacked vertically, one per row.
- A closed customer card shows only **name, phone, and balance**, all on one horizontal line.
- There is no separate history button. Clicking a card opens/closes its complete history; more than one card may be open.
- An open card shows the **limit**, the full history (newest first), and an **Edit** button.
- The Edit button opens a popup box with **name and limit** fields. Phone is shown but cannot be changed. The popup has **Save** and **Cancel**.
- Save data in the browser so it survives refresh (R7).

## Rules
- R1: A customer needs a name, a phone number and an udhaar limit (whole rupees, above 0). The phone number must be exactly 11 digits total, using only the digits 0-9 (for example `03001234567`); no dashes, spaces, or other characters are allowed. Two customers cannot have the same phone number. Phone is permanent and cannot be edited. Name and limit can be edited. A customer is identified by phone number when adding udhaar or receiving a payment.
- R2: Udhaar and payment amounts are whole rupees, more than 0. Each add must include a valid date in `YYYY-MM-DD` format (a real calendar date, not empty).
- R3: Balance = all udhaar minus all payments. Each customer has a separate balance.
- R4: New udhaar cannot take the balance above the limit. Exactly at the limit is allowed. Editing a limit cannot set it below the customer's current balance.
- R5: A payment cannot be more than the balance.
- R6: If something is refused, nothing changes and the page shows a clear message. The message must fit the situation. For duplicate customer details, the message must not say "phone number already exists" and must not reveal any saved contact.
- R7: The data is still there after refreshing the page. Customers, limits, and full history must persist.

## Edge cases
- Duplicate phone at add: refuse with a safe message, e.g. "This customer cannot be added with those details." Do not mention "phone number already exists" and do not show saved contact data.
- Missing or empty name/phone: refuse with a clear message.
- Phone is not exactly 11 digits or contains a dash/space/letter: refuse with a clear message, e.g. "Phone must be exactly 11 digits (numbers only)."
- Limit missing, zero, negative, or not a whole number: refuse.
- Limit not whole rupees when editing: refuse; no change.
- Limit edit below the current balance: refuse; no change.
- Udhaar/payment amount missing, zero, negative, or not a whole number: refuse.
- Invalid or empty date: refuse. Valid format is `YYYY-MM-DD`; impossible dates are refused. Past and future dates are both allowed (no date restriction was requested).
- Udhaar that would go over the limit: refuse.
- Payment bigger than the balance: refuse.
- Phone not found when adding udhaar/payment: refuse with "Customer not found." The app looks up the customer by phone, using the phone number, amount, and date for udhaar, and the phone number, amount, and date for payment.
- Saved data missing or unreadable: start with an empty khata, do not crash, and show a clear message if needed.
- Editing phone: not offered (phone is permanent).
- History is display-only; entries cannot be edited or deleted.
- Switching tabs must not clear any typed values in the other forms.
- Cancel in the Edit popup or clicking outside it closes the popup without changes.
- Saving the Edit popup with invalid values shows a clear message and keeps the popup open with no changes.
- Closed customer card must not show the limit or history.
- History inside an open card is newest first; customer cards are newest added first.

## Not included
- Login, online payment, SMS.
- Editing or deleting a customer's phone.
- Deleting customers or history entries.
- Multiple shops/users, reports, exports, or currency other than rupees.
- Any server/database; only browser localStorage.

## Change log
- Version 1: first version.
- Version 2: added editable name/limit, phone permanence, per-customer history, card UI, date validation, safe duplicate message, persisted history, and the localStorage key/data shape.
- Version 3: phone must be exactly 11 digits with no dashes/spaces; customer lookup by phone for udhaar/payment; "Customer not found." message.
- Version 4: tabs for the three forms; customers newest first; closed cards show only name/phone/balance; Complete history opens limit + newest-first history + Edit; Edit popup for name/limit with Save/Cancel.
- Version 5: form inputs stacked vertically in each tab; tabs remain horizontal. No business rules changed.
- Version 6: closed customer cards show name/phone/balance on one horizontal line; the "Complete history" button is removed and clicking the card toggles its history. No business rules changed.
- Version 7: customer cards are stacked vertically, one per row. No business rules changed.

# spec.md: WHAT we are building

## Goal
Mini Khata replaces a paper khata for a small shop in Karachi. It shows who owes how much on one simple page that works in the browser.

## Features
- Add a customer with name, phone, and udhaar limit. The phone must be exactly 11 digits (no dashes or spaces).
- Add udhaar (credit) for a customer.
- Receive a payment from a customer.
- Show every customer as a card with name, phone, limit, and current balance.
- Show each customer's history (udhaar and payments with amount and date) inside the card.
- Edit a customer's name and udhaar limit (phone cannot be changed).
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

## Not included
- Login, online payment, SMS.
- Editing or deleting a customer's phone.
- Deleting customers or history entries.
- Multiple shops/users, reports, exports, or currency other than rupees.
- Any server/database; only browser localStorage.

## Change log
- Version 1: first version
- Version 2: added editable name/limit, phone permanence, per-customer history, card UI, date validation, safe duplicate message, persisted history, and the proposed localStorage key/data shape.
- Version 3: phone must be exactly 11 digits with no dashes/spaces; customer lookup by phone for udhaar/payment; "Customer not found." message.

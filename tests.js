// The 8 given tests. Do not change them. Add your own at the bottom.
function shop() { const k = createKhata(); accepted(k.addCustomer({ name: "Ahmed", phone: "03001234567", limit: 5000 }), "Add customer"); return k; }

test("T1 (R3) Udhaar of 1,500 makes the balance 1,500", () => {
  const k = shop(); accepted(k.addUdhaar("03001234567", 1500, "2026-12-01")); equal(k.getBalance("03001234567"), 1500, "Balance");
});
test("T2 (R3) Payment of 500 makes the balance 1,000", () => {
  const k = shop(); k.addUdhaar("03001234567", 1500, "2026-12-01"); accepted(k.addPayment("03001234567", 500, "2026-12-02")); equal(k.getBalance("03001234567"), 1000, "Balance");
});
test("T3 (R1) The same phone number twice is refused", () => {
  const k = shop(); refused(k.addCustomer({ name: "Sara", phone: "03001234567", limit: 3000 }), "Second customer");
});
test("T4 (R2) Amounts of 0 and -100 are refused", () => {
  const k = shop(); refused(k.addUdhaar("03001234567", 0, "2026-12-01"), "Amount 0"); refused(k.addUdhaar("03001234567", -100, "2026-12-01"), "Amount -100"); equal(k.getBalance("03001234567"), 0, "Balance");
});
test("T5 (R4) Udhaar exactly up to the limit is accepted", () => {
  const k = shop(); k.addUdhaar("03001234567", 4000, "2026-12-01"); accepted(k.addUdhaar("03001234567", 1000, "2026-12-02")); equal(k.getBalance("03001234567"), 5000, "Balance");
});
test("T6 (R4, R6) Rs 1 above the limit is refused and the balance stays the same", () => {
  const k = shop(); k.addUdhaar("03001234567", 5000, "2026-12-01"); refused(k.addUdhaar("03001234567", 1, "2026-12-02")); equal(k.getBalance("03001234567"), 5000, "Balance");
});
test("T7 (R5) A payment bigger than the balance is refused", () => {
  const k = shop(); k.addUdhaar("03001234567", 1000, "2026-12-01"); refused(k.addPayment("03001234567", 1001, "2026-12-02")); equal(k.getBalance("03001234567"), 1000, "Balance");
});
test("T8 (R3) Two customers have separate balances", () => {
  const k = shop(); accepted(k.addCustomer({ name: "Sara", phone: "03009876543", limit: 3000 })); k.addUdhaar("03001234567", 700, "2026-12-01"); k.addUdhaar("03009876543", 200, "2026-12-01");
  equal(k.getBalance("03001234567"), 700, "Ahmed"); equal(k.getBalance("03009876543"), 200, "Sara");
});

// MY TESTS (write these after the client change)
// test("T9 (R8) ...", () => { ... });

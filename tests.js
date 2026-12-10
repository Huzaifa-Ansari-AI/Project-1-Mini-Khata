// The 8 given tests. Do not change them. Add your own at the bottom.
function shop() { const k = createKhata(); accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer"); return k; }

test("T1 (R3) Udhaar of 1,500 makes the balance 1,500", () => {
  const k = shop(); accepted(k.addUdhaar("0300-1", 1500, "2026-12-01")); equal(k.getBalance("0300-1"), 1500, "Balance");
});
test("T2 (R3) Payment of 500 makes the balance 1,000", () => {
  const k = shop(); k.addUdhaar("0300-1", 1500, "2026-12-01"); accepted(k.addPayment("0300-1", 500, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T3 (R1) The same phone number twice is refused", () => {
  const k = shop(); refused(k.addCustomer({ name: "Sara", phone: "0300-1", limit: 3000 }), "Second customer");
});
test("T4 (R2) Amounts of 0 and -100 are refused", () => {
  const k = shop(); refused(k.addUdhaar("0300-1", 0, "2026-12-01"), "Amount 0"); refused(k.addUdhaar("0300-1", -100, "2026-12-01"), "Amount -100"); equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T5 (R4) Udhaar exactly up to the limit is accepted", () => {
  const k = shop(); k.addUdhaar("0300-1", 4000, "2026-12-01"); accepted(k.addUdhaar("0300-1", 1000, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T6 (R4, R6) Rs 1 above the limit is refused and the balance stays the same", () => {
  const k = shop(); k.addUdhaar("0300-1", 5000, "2026-12-01"); refused(k.addUdhaar("0300-1", 1, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T7 (R5) A payment bigger than the balance is refused", () => {
  const k = shop(); k.addUdhaar("0300-1", 1000, "2026-12-01"); refused(k.addPayment("0300-1", 1001, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T8 (R3) Two customers have separate balances", () => {
  const k = shop(); accepted(k.addCustomer({ name: "Sara", phone: "0300-2", limit: 3000 })); k.addUdhaar("0300-1", 700, "2026-12-01"); k.addUdhaar("0300-2", 200, "2026-12-01");
  equal(k.getBalance("0300-1"), 700, "Ahmed"); equal(k.getBalance("0300-2"), 200, "Sara");
});

// MY TESTS (write these after the client change)
// test("T9 (R8) ...", () => { ... });

test("E1 (R1, R2, R6) Invalid names, decimals, and non-positive amounts are refused", () => {
  const k = shop();
  refused(k.addCustomer({ name: "   ", phone: "0300-2", limit: 1000 }), "Empty name");
  refused(k.addCustomer({ name: "Sara", phone: "0300-2", limit: 0 }), "Zero limit");
  refused(k.addCustomer({ name: "Sara", phone: "0300-2", limit: 500.5 }), "Decimal limit");
  accepted(k.addUdhaar("0300-1", 1000, "2026-12-01"), "Initial udhaar");
  refused(k.addUdhaar("0300-1", 100.5, "2026-12-01"), "Decimal udhaar");
  refused(k.addPayment("0300-1", 0, "2026-12-02"), "Zero payment");
  refused(k.addPayment("0300-1", -50, "2026-12-02"), "Negative payment");
  refused(k.addPayment("0300-1", 10.25, "2026-12-02"), "Decimal payment");
  equal(k.getBalance("0300-1"), 1000, "Balance unchanged");
});

test("E2 (R6) Unknown phone number is refused for udhaar and payment", () => {
  const k = shop();
  refused(k.addUdhaar("0399-9", 100, "2026-12-01"), "Unknown phone udhaar");
  refused(k.addPayment("0399-9", 50, "2026-12-01"), "Unknown phone payment");
  equal(k.getBalance("0399-9"), 0, "Unknown phone balance");
});

test("E3 (R7) getData() and createKhata(savedData) round-trip preserves balances and limits", () => {
  const k1 = shop();
  accepted(k1.addUdhaar("0300-1", 1500, "2026-12-01"));
  accepted(k1.addPayment("0300-1", 500, "2026-12-02"));
  const saved = JSON.parse(JSON.stringify(k1.getData()));
  const k2 = createKhata(saved);
  equal(k2.getBalance("0300-1"), 1000, "Restored balance");
  refused(k2.addCustomer({ name: "Dup", phone: "0300-1", limit: 1000 }), "Duplicate phone after restore");
  refused(k2.addUdhaar("0300-1", 4001, "2026-12-03"), "Over limit after restore");
  accepted(k2.addUdhaar("0300-1", 4000, "2026-12-03"), "Up to limit after restore");
  equal(k2.getBalance("0300-1"), 5000, "Updated balance");
});

test("E4 (R1) Trimmed phone numbers prevent duplicates with spaces", () => {
  const k = shop();
  refused(k.addCustomer({ name: "Sara", phone: " 0300-1 ", limit: 2000 }), "Phone with spaces");
});

function isWholeRupees(value) {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function cloneSavedState(savedData) {
  const customers = {};
  const transactions = [];

  if (!savedData || typeof savedData !== "object") {
    return { customers, transactions };
  }

  if (savedData.customers && typeof savedData.customers === "object" && !Array.isArray(savedData.customers)) {
    for (const key of Object.keys(savedData.customers)) {
      const c = savedData.customers[key];
      if (
        c &&
        typeof c === "object" &&
        typeof c.name === "string" &&
        typeof c.phone === "string" &&
        isWholeRupees(c.limit)
      ) {
        const cleanPhone = c.phone.trim();
        const cleanName = c.name.trim();
        if (cleanPhone && cleanName) {
          customers[cleanPhone] = {
            name: cleanName,
            phone: cleanPhone,
            limit: c.limit,
          };
        }
      }
    }
  }

  if (Array.isArray(savedData.transactions)) {
    for (const t of savedData.transactions) {
      if (
        t &&
        typeof t === "object" &&
        (t.type === "udhaar" || t.type === "payment") &&
        typeof t.phone === "string" &&
        isWholeRupees(t.amount)
      ) {
        transactions.push({
          type: t.type,
          phone: t.phone.trim(),
          amount: t.amount,
          date: typeof t.date === "string" ? t.date : "",
        });
      }
    }
  }

  return { customers, transactions };
}

function createKhata(savedData) {
  const state = cloneSavedState(savedData);

  function addCustomer(input) {
    if (!input || typeof input !== "object") {
      return { ok: false, error: "Customer details are required." };
    }

    const name = typeof input.name === "string" ? input.name.trim() : "";
    const phone = typeof input.phone === "string" ? input.phone.trim() : "";
    const limit = input.limit;

    if (!name) {
      return { ok: false, error: "Customer name is required." };
    }
    if (!phone) {
      return { ok: false, error: "Customer phone number is required." };
    }
    if (!isWholeRupees(limit)) {
      return { ok: false, error: "Udhaar limit must be a whole number greater than 0." };
    }
    if (Object.prototype.hasOwnProperty.call(state.customers, phone)) {
      return { ok: false, error: "A customer with this phone number already exists." };
    }

    state.customers[phone] = { name, phone, limit };
    return { ok: true };
  }

  function validateTransaction(phone, amount, label) {
    const cleanPhone = typeof phone === "string" ? phone.trim() : "";
    if (!cleanPhone || !Object.prototype.hasOwnProperty.call(state.customers, cleanPhone)) {
      return { ok: false, error: "Customer not found." };
    }
    if (!isWholeRupees(amount)) {
      return { ok: false, error: label + " amount must be a whole number greater than 0." };
    }
    return { ok: true, cleanPhone };
  }

  function addUdhaar(phone, amount, date) {
    const check = validateTransaction(phone, amount, "Udhaar");
    if (!check.ok) {
      return check;
    }

    const customer = state.customers[check.cleanPhone];
    const currentBalance = getBalance(check.cleanPhone);
    if (currentBalance + amount > customer.limit) {
      return {
        ok: false,
        error: "Udhaar exceeds customer limit of Rs " + customer.limit + ".",
      };
    }

    const cleanDate = typeof date === "string" ? date.trim() : "";
    state.transactions.push({
      type: "udhaar",
      phone: check.cleanPhone,
      amount,
      date: cleanDate,
    });
    return { ok: true };
  }

  function addPayment(phone, amount, date) {
    const check = validateTransaction(phone, amount, "Payment");
    if (!check.ok) {
      return check;
    }

    const currentBalance = getBalance(check.cleanPhone);
    if (amount > currentBalance) {
      return {
        ok: false,
        error: "Payment exceeds current balance of Rs " + currentBalance + ".",
      };
    }

    const cleanDate = typeof date === "string" ? date.trim() : "";
    state.transactions.push({
      type: "payment",
      phone: check.cleanPhone,
      amount,
      date: cleanDate,
    });
    return { ok: true };
  }

  function getBalance(phone) {
    const cleanPhone = typeof phone === "string" ? phone.trim() : "";
    if (!cleanPhone || !Object.prototype.hasOwnProperty.call(state.customers, cleanPhone)) {
      return 0;
    }

    let balance = 0;
    for (const t of state.transactions) {
      if (t.phone === cleanPhone) {
        if (t.type === "udhaar") {
          balance += t.amount;
        } else if (t.type === "payment") {
          balance -= t.amount;
        }
      }
    }
    return balance;
  }

  function getData() {
    const customersCopy = {};
    for (const key of Object.keys(state.customers)) {
      const c = state.customers[key];
      customersCopy[key] = { name: c.name, phone: c.phone, limit: c.limit };
    }
    const transactionsCopy = state.transactions.map((t) => ({
      type: t.type,
      phone: t.phone,
      amount: t.amount,
      date: t.date,
    }));
    return { customers: customersCopy, transactions: transactionsCopy };
  }

  return {
    addCustomer,
    addUdhaar,
    addPayment,
    getBalance,
    getData,
  };
}

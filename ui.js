(function () {
  const STORAGE_KEY = "mini-khata-data";

  const statusBanner = document.getElementById("status-banner");
  const customerForm = document.getElementById("customer-form");
  const customerNameInput = document.getElementById("customer-name");
  const customerPhoneInput = document.getElementById("customer-phone");
  const customerLimitInput = document.getElementById("customer-limit");

  const udhaarForm = document.getElementById("udhaar-form");
  const udhaarCustomerSelect = document.getElementById("udhaar-customer");
  const udhaarAmountInput = document.getElementById("udhaar-amount");
  const udhaarDateInput = document.getElementById("udhaar-date");

  const paymentForm = document.getElementById("payment-form");
  const paymentCustomerSelect = document.getElementById("payment-customer");
  const paymentAmountInput = document.getElementById("payment-amount");
  const paymentDateInput = document.getElementById("payment-date");

  const summaryText = document.getElementById("summary-text");
  const emptyState = document.getElementById("empty-state");
  const tableWrapper = document.getElementById("customers-table-wrapper");
  const customersTbody = document.getElementById("customers-tbody");

  function todayISO() {
    const now = new Date();
    const year = String(now.getFullYear());
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  function loadKhata() {
    let savedData = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        savedData = JSON.parse(raw);
      }
    } catch (err) {
      savedData = null;
    }
    return createKhata(savedData);
  }

  function saveKhata(khata) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(khata.getData()));
    } catch (err) {
      showMessage("Could not save data to browser storage.", true);
    }
  }

  function parseRupees(raw) {
    const trimmed = String(raw == null ? "" : raw).trim();
    if (!trimmed) {
      return NaN;
    }
    return Number(trimmed);
  }

  function showMessage(text, isError) {
    statusBanner.textContent = text;
    statusBanner.classList.toggle("status-error", Boolean(isError));
    statusBanner.classList.toggle("status-success", !isError);
    statusBanner.hidden = false;
  }

  function populateCustomerSelect(selectEl, customers) {
    const previousValue = selectEl.value;
    selectEl.textContent = "";

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "-- Select customer --";
    selectEl.appendChild(placeholder);

    for (const customer of customers) {
      const option = document.createElement("option");
      option.value = customer.phone;
      option.textContent = customer.name + " (" + customer.phone + ")";
      selectEl.appendChild(option);
    }

    if (previousValue && customers.some((c) => c.phone === previousValue)) {
      selectEl.value = previousValue;
    }
  }

  function createCell(text, label, isNumeric) {
    const td = document.createElement("td");
    td.textContent = text;
    td.setAttribute("data-label", label);
    if (isNumeric) {
      td.className = "num";
    }
    return td;
  }

  function renderCustomers(khata) {
    const data = khata.getData();
    const customers = Object.values(data.customers);

    populateCustomerSelect(udhaarCustomerSelect, customers);
    populateCustomerSelect(paymentCustomerSelect, customers);

    customersTbody.textContent = "";
    let totalOwed = 0;

    for (const customer of customers) {
      const balance = khata.getBalance(customer.phone);
      totalOwed += balance;

      const row = document.createElement("tr");
      const nameCell = document.createElement("th");
      nameCell.scope = "row";
      nameCell.textContent = customer.name;

      row.appendChild(nameCell);
      row.appendChild(createCell(customer.phone, "Phone", false));
      row.appendChild(createCell(customer.limit.toLocaleString(), "Limit (Rs)", true));
      row.appendChild(createCell(balance.toLocaleString(), "Balance (Rs)", true));
      customersTbody.appendChild(row);
    }

    const countLabel = customers.length === 1 ? "1 customer" : customers.length + " customers";
    summaryText.textContent = countLabel + " \u00B7 Total owed: Rs " + totalOwed.toLocaleString();

    const hasCustomers = customers.length > 0;
    emptyState.hidden = hasCustomers;
    tableWrapper.hidden = !hasCustomers;
  }

  const khata = loadKhata();
  udhaarDateInput.value = todayISO();
  paymentDateInput.value = todayISO();
  renderCustomers(khata);

  customerForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const result = khata.addCustomer({
      name: customerNameInput.value,
      phone: customerPhoneInput.value,
      limit: parseRupees(customerLimitInput.value),
    });

    if (!result.ok) {
      showMessage(result.error, true);
      return;
    }

    saveKhata(khata);
    renderCustomers(khata);
    customerForm.reset();
    showMessage("Customer added.", false);
  });

  udhaarForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const phone = udhaarCustomerSelect.value;
    if (!phone) {
      showMessage("Please select a customer.", true);
      return;
    }

    const date = udhaarDateInput.value || todayISO();
    const result = khata.addUdhaar(phone, parseRupees(udhaarAmountInput.value), date);

    if (!result.ok) {
      showMessage(result.error, true);
      return;
    }

    saveKhata(khata);
    renderCustomers(khata);
    udhaarAmountInput.value = "";
    udhaarDateInput.value = todayISO();
    showMessage("Udhaar recorded.", false);
  });

  paymentForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const phone = paymentCustomerSelect.value;
    if (!phone) {
      showMessage("Please select a customer.", true);
      return;
    }

    const date = paymentDateInput.value || todayISO();
    const result = khata.addPayment(phone, parseRupees(paymentAmountInput.value), date);

    if (!result.ok) {
      showMessage(result.error, true);
      return;
    }

    saveKhata(khata);
    renderCustomers(khata);
    paymentAmountInput.value = "";
    paymentDateInput.value = todayISO();
    showMessage("Payment recorded.", false);
  });
})();

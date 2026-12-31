let summaryRows = [];

document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Redirect non-admins
  if (!token || parseInt(role) !== 1) {
    window.location.href = "/auth/login";
    return;
  }

  const username = localStorage.getItem("username") || "Admin";
  document.getElementById("navUsername").textContent = username;

  // Load all sales by default
  loadSummary();
});

// Load sales order summary from API
async function loadSummary() {
  const token = localStorage.getItem("token");
  const startDate = document.getElementById("startDate").value;
  const endDate = document.getElementById("endDate").value;
  const productType = document.getElementById("productCategory").value;
  const gender = document.getElementById("genderFilter").value;
  const sortBy = document.getElementById("sortBy").value;
  const msgEl = document.getElementById("message");

  // Validate date range
  if (startDate && endDate && startDate > endDate) {
    showMessage(msgEl, "Start date cannot be after end date.", "error");
    return;
  }

  msgEl.className = "message hidden";

  const params = new URLSearchParams();

  if (startDate) params.append("startDate", startDate);
  if (endDate) params.append("endDate", endDate);
  if (productType) params.append("productType", productType);
  if (gender) params.append("gender", gender);
  if (sortBy) params.append("sortBy", sortBy);

  try {
    const res = await fetch(
      `/api/saleOrder/summary?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await res.json();

    if (res.ok && data.success) {
      summaryRows = data.summary;

      renderTable(summaryRows);
      updateStatCards(summaryRows);
    } else {
      clearTable();

      showMessage(
        msgEl,
        data.message || "Failed to retrieve sales summary.",
        "error"
      );
    }
  } catch (err) {
    console.error(err);
    clearTable();

    showMessage(
      msgEl,
      "Server error. Please try again.",
      "error"
    );
  }
}

// Display SQL results in the table
function renderTable(rows) {
  const tbody = document.getElementById("summaryTableBody");
  const countEl = document.getElementById("resultCount");

  tbody.replaceChildren();

  countEl.textContent = `${rows.length} product(s) found`;

  if (rows.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="table-placeholder">
          <div class="placeholder-content">
            <div class="placeholder-icon">🔍</div>
            <p>No records match your filter criteria.</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  rows.forEach((row) => {
    const tr = document.createElement("tr");

    const values = [
      row.productId,
      row.productName,
      row.productType,
      row.totalOrders,
      row.totalQuantity
    ];

    values.forEach((value) => {
      const td = document.createElement("td");
      td.textContent = value ?? "–";
      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });
}

// Update display statistics using SQL summary results
function updateStatCards(rows) {
  const totalProducts = rows.length;

  const totalQuantity = rows.reduce(
    (sum, row) => sum + Number(row.totalQuantity),
    0
  );

  let topProduct = "–";
  let highestQuantity = 0;

  rows.forEach((row) => {
    const quantity = Number(row.totalQuantity);

    if (quantity > highestQuantity) {
      highestQuantity = quantity;
      topProduct = row.productName;
    }
  });

  document.getElementById("statTotalProducts").textContent =
    totalProducts;

  document.getElementById("statTotalQuantity").textContent =
    totalQuantity;

  document.getElementById("statTopProduct").textContent =
    topProduct;

  document.getElementById("statHighestQuantity").textContent =
    highestQuantity;
}

// Clear table and statistics
function clearTable() {
  summaryRows = [];

  document.getElementById("resultCount").textContent =
    "No data loaded";

  document.getElementById("summaryTableBody").innerHTML = `
    <tr>
      <td colspan="5" class="table-placeholder">
        <div class="placeholder-content">
          <div class="placeholder-icon">📊</div>
          <p>Use the filters above and click Search to load data.</p>
        </div>
      </td>
    </tr>
  `;

  [
    "statTotalProducts",
    "statTotalQuantity",
    "statTopProduct",
    "statHighestQuantity"
  ].forEach((id) => {
    document.getElementById(id).textContent = "–";
  });
}

// Reset all filters
function resetFilters() {
  document.getElementById("startDate").value = "";
  document.getElementById("endDate").value = "";
  document.getElementById("productCategory").value = "";
  document.getElementById("genderFilter").value = "";
  document.getElementById("sortBy").value = "quantity";

  document.getElementById("message").className =
    "message hidden";

  loadSummary();
}

// Export current results as CSV
function exportCSV() {
  if (summaryRows.length === 0) {
    alert("No data to export. Please search first.");
    return;
  }

  const headers = [
    "Product ID",
    "Product Name",
    "Product Category",
    "Total Orders",
    "Total Quantity Sold"
  ];

  const rows = summaryRows.map((row) => [
    row.productId,
    row.productName,
    row.productType,
    row.totalOrders,
    row.totalQuantity
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row.map((value) => {
        let text = String(value ?? "");

        // Prevent spreadsheet formula injection
        if (/^[=+\-@\t\r\n]/.test(text)) {
          text = "'" + text;
        }

        return `"${text.replace(/"/g, '""')}"`;
      }).join(",")
    )
    .join("\r\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "sales_order_summary.csv";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

// Display messages
function showMessage(el, msg, type) {
  el.textContent = msg;
  el.className = `message ${type}`;
}

// Logout
function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}
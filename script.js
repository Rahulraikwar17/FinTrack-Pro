const body = document.querySelector("body");
const themeBtn = document.querySelector("#theme");
const form = document.querySelector("form");
const transactionsList = document.querySelector(".transactions-list");
const totalBalance = document.querySelector(".amount-balance");
const totalIncome = document.querySelector(".amount-income");
const totalExpenses = document.querySelector(".amount-expense");
const totalTransactions = document.querySelector(".amount-transactions");
const todayDate = document.querySelector("#date");
const amount = document.querySelector("#amount");
const description = document.querySelector("#description");
const types = document.querySelector("#types");
const category = document.querySelector("#category");
const formLabel = document.querySelector(".form-label");
const addBtn = document.querySelector(".add-btn");
const allBtn = document.querySelector(".all-btn");
const incomeBtn = document.querySelector(".income-btn");
const expenseBtn = document.querySelector(".expense-btn");
const tranasactionsCard = document.querySelector(".transactions-card");
const ctx = document.getElementById("myChart");
const chartIncome = document.querySelector("#chart-income");
const chartExpense = document.querySelector("#chart-expense");
const chartBalance = document.querySelector("#chart-balance");
const settingsBtn = document.querySelector(".settings-btn");
const dashboardBtn = document.querySelector(".dashboard-btn");
const resetAllData = document.querySelector(".Reset-all-data");
const saveProfileBtn = document.querySelector(".save-profile-btn");
const currencySelect = document.querySelector(".currency-select");
const fullNameInput = document.querySelector(".fullname-input");
const hamburger = document.querySelector(".hamburger");
const asideBar = document.querySelector("aside");

let userName = "userName";
let currentCurrencyNow = "₹";
let currencyTag = "INR ₹";
saveProfileBtn.addEventListener("click", () => {
  const nameInput = fullNameInput.value;
  const currencyInput = currencySelect.value;

  const settingData = {
    nameInput,
    currencyInput,
  };
  localStorage.setItem("settingData", JSON.stringify(settingData));
  currencyChecker();
  ui();
  chartGraph();
  updateSummary();
  settingsBtn.classList.remove("active-btn");
  dashboardBtn.classList.add("active-btn");
  document.querySelector("main").classList.remove("hide-sections");
});
function currencyChecker() {
  const getSettingData = JSON.parse(localStorage.getItem("settingData"));

  if (getSettingData) {
    userName = getSettingData.nameInput;
    const currencies = {
      "INR (₹)": { symbol: "₹", tag: "INR (₹)" },
      "USD ($)": { symbol: "$", tag: "USD ($)" },
      "EUR (€)": { symbol: "€", tag: "EUR (€)" },
      "GBP (£)": { symbol: "£", tag: "GBP (£)" },
    };

    const current = currencies[getSettingData.currencyInput];

    if (current) {
      currentCurrencyNow = current.symbol;
      currencyTag = current.tag;
    }
  }

  document.querySelector(".user-name").textContent = `${userName}`;
  document.querySelector(".current-currency").textContent = `${currencyTag}`;
}

currencyChecker();

const today = new Date().toISOString().split("T")[0];

todayDate.value = today;
todayDate.max = today;

let cashFlowChart;
let editId = null;
let currentFilter = "All";
function themeToggle() {
  const theme = localStorage.getItem("theme");

  if (theme === "dark") {
    document.body.classList.add("dark");
    themeBtn.classList.replace("fa-moon", "fa-sun");
  } else {
    document.body.classList.remove("dark");
    themeBtn.classList.replace("fa-sun", "fa-moon");
  }
}

themeToggle();

themeBtn.addEventListener("click", () => {
  body.classList.toggle("dark");

  if (body.classList.contains("dark")) {
    localStorage.setItem("theme", "dark");
    themeBtn.classList.replace("fa-moon", "fa-sun");
  } else {
    localStorage.setItem("theme", "light");
    themeBtn.classList.replace("fa-sun", "fa-moon");
  }
});
const transactionData =
  JSON.parse(localStorage.getItem("transactionData")) || [];

ui();

function ui() {
  transactionsList.innerHTML = "";
  let dataToRender;

  if (currentFilter === "All") {
    dataToRender = transactionData;
  } else if (currentFilter === "Expense") {
    dataToRender = transactionData.filter((item) => item.types === "Expense");
  } else {
    dataToRender = transactionData.filter((item) => item.types === "Income");
  }
  dataToRender.forEach((elem) => {
    const [year, month, day] = elem.date.split("-");
    const formattedDate = `${day}/${month}/${year}`;
    transactionsList.innerHTML += `
    <div class="transactions-data" data-id ="${elem.UID}">
      <div class="part1">
        <i class="fa-solid ${
          elem.types === "Income"
            ? "fa-arrow-up arrow-up"
            : "fa-arrow-down arrow-down"
        }"></i>

        <div class="part1-wrap">
          <h3>${elem.description}</h3>
          <p>${elem.types}</p>
        </div>
      </div>

      <div class="part2">
        <div class="category-data">${elem.category}</div>
      </div>

      <div class="part3">
        <div class="date-data">${formattedDate}</div>
      </div>

      <div class="part4">
        <div class="money-data">
          ${
            elem.types === "Expense"
              ? "-" +
                elem.amount.toLocaleString("en-IN") +
                ".00 " +
                currentCurrencyNow
              : "+" +
                elem.amount.toLocaleString("en-IN") +
                ".00 " +
                currentCurrencyNow
          }
        </div>

        <div class="actions">
          <button class="edit-btn">
            <i class="fa-solid fa-pencil"></i>
          </button>

          <button class="delete-btn">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    </div>
  `;
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const formData = new FormData(form);

  const amount = Number(formData.get("amount"));
  const description = formData.get("description");
  const types = formData.get("type");
  const category = formData.get("category");
  const date = formData.get("date");

  if (!description.trim() || !types.trim() || !category.trim()) {
    alert("Please fill all fields!");
    return;
  }

  if (!amount || amount <= 0) {
    alert("Amount should be greater than 0");
    return;
  }

  if (editId === null) {
    let UID = Date.now();
    transactionData.push({
      amount,
      description,
      types,
      category,
      date,
      UID,
    });
  } else {
    const transacIndex = transactionData.findIndex(
      (item) => item.UID === editId,
    );
    transactionData[transacIndex].amount = amount;
    transactionData[transacIndex].description = description;
    transactionData[transacIndex].types = types;
    transactionData[transacIndex].category = category;
    transactionData[transacIndex].date = date;
    addBtn.innerHTML = `<i class="fa-solid fa-plus"></i> Add Transaction`;
    formLabel.innerHTML = `<i class="fa-solid fa-file-circle-plus"></i> Add Transaction`;
  }
  editId = null;
  localStorage.setItem("transactionData", JSON.stringify(transactionData));

  ui();
  updateSummary();
  chartGraph();
  form.reset();
  todayDate.value = today;
});

function getSummary() {
  let income = 0;
  let expenses = 0;
  let transaction = transactionData.length;
  transactionData.forEach((elem) => {
    if (elem.types === "Expense") {
      expenses += elem.amount;
    }
    if (elem.types === "Income") {
      income += elem.amount;
    }
  });
  const balance = income - expenses;

  return { balance, income, expenses, transaction };
}
function updateSummary() {
  const { balance, income, expenses, transaction } = getSummary();

  totalBalance.textContent = `${currentCurrencyNow} ${balance.toLocaleString("en-IN")}.00`;
  totalExpenses.textContent = `${currentCurrencyNow}  ${expenses.toLocaleString("en-IN")}.00`;
  totalIncome.textContent = `${currentCurrencyNow} ${income.toLocaleString("en-IN")}.00`;
  totalTransactions.textContent = `${transaction}`;
}

updateSummary();

const editBtn = document.querySelector(".edit-btn");
const deleteBtn = document.querySelector(".delete-btn");

transactionsList.addEventListener("click", (e) => {
  if (e.target.closest(".edit-btn")) {
    const transac = e.target.closest(".transactions-data");
    let transacId = Number(transac.dataset.id);

    const transacData = transactionData.find((t) => t.UID === transacId);

    amount.value = transacData.amount;
    category.value = transacData.category;
    types.value = transacData.types;
    description.value = transacData.description;
    todayDate.value = transacData.date;

    formLabel.innerHTML = `<i class="fa-solid fa-pencil"></i> Edit Transaction`;
    addBtn.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> Save Changes`;
    editId = transacId;

    form.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    amount.focus();
  }
});

transactionsList.addEventListener("click", (e) => {
  if (e.target.closest(".delete-btn")) {
    const isConfirm = confirm(
      "⚠️ Are you sure you want to delete this transaction?",
    );

    if (!isConfirm) return;
    let transac = e.target.closest(".transactions-data");
    const id = Number(transac.dataset.id);

    let transacIndex = transactionData.findIndex((item) => item.UID == id);

    if (transacIndex !== -1) transactionData.splice(transacIndex, 1);
  }

  localStorage.setItem("transactionData", JSON.stringify(transactionData));
  updateSummary();
  chartGraph();
  ui();
});

incomeBtn.addEventListener("click", (e) => {
  currentFilter = "Income";

  setActiveButton(incomeBtn);

  ui();
});
expenseBtn.addEventListener("click", (e) => {
  currentFilter = "Expense";
  setActiveButton(expenseBtn);
  ui();
});
allBtn.addEventListener("click", (e) => {
  currentFilter = "All";

  setActiveButton(allBtn);
  ui();
});

setActiveButton(allBtn);

function setActiveButton(activeBtn) {
  allBtn.classList.remove("active");
  incomeBtn.classList.remove("active");
  expenseBtn.classList.remove("active");

  activeBtn.classList.add("active");
}

function chartGraph() {
  const { balance, income, expenses } = getSummary();
  if (income === 0 && expenses === 0) {
    document.querySelector(".chart-parent").classList.add("chart-remove");
    // document.querySelector(".chart-parent").classList.remove("chart-remove");

    if (cashFlowChart) {
      cashFlowChart.destroy();
      cashFlowChart = null;
    }
    document.querySelector(".no-insights").style.display = "flex";
    return;
  }
  document.querySelector(".no-insights").style.display = "none";
  document.querySelector(".chart-parent").classList.remove("chart-remove");
  let incomePercentage = 0;
  let expensePercentage = 0;

  if (income > 0) {
    incomePercentage = Math.round((balance / income) * 100);
    expensePercentage = Math.round((expenses / income) * 100);
  }
  if (cashFlowChart) {
    cashFlowChart.destroy();
  }

  cashFlowChart = new Chart(ctx, {
    type: "doughnut",

    data: {
      labels: ["Income", "Expense"],

      datasets: [
        {
          data: [income, expenses],

          backgroundColor: ["#22c55e", "#ef4444"],

          borderWidth: 0,
        },
      ],
    },

    options: {
      responsive: true,
      cutout: "60%",

      plugins: {
        legend: { display: false },
      },
    },
  });

  chartBalance.textContent = `${currentCurrencyNow} ${balance.toLocaleString("en-IN")}`;
  chartIncome.textContent = `${currentCurrencyNow}${income.toLocaleString("en-IN")} (${incomePercentage}%)`;

  chartExpense.textContent = `${currentCurrencyNow} ${expenses.toLocaleString("en-IN")} (${expensePercentage}%)`;
}

settingsBtn.addEventListener("click", () => {
  document.querySelector("main").classList.add("hide-sections");
  settingsBtn.classList.add("active-btn");
  dashboardBtn.classList.remove("active-btn");
  asideBar.style.left = "-100%";
});

dashboardBtn.addEventListener("click", () => {
  settingsBtn.classList.remove("active-btn");
  dashboardBtn.classList.add("active-btn");
  document.querySelector("main").classList.remove("hide-sections");
  asideBar.style.left = "-100%";
});

resetAllData.addEventListener("click", () => {
  let isConfirm = confirm(
    "Are you sure?\nThis will permanently delete all transactions.",
  );
  if (isConfirm) {
    localStorage.clear();
    location.reload();
  }
});
hamburger.addEventListener("click", () => {
  asideBar.style.left = "0";
});

chartGraph();

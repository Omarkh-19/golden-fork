
const $ = id => document.getElementById(id);

const defaultData = {
    foods: [
        { name: "Burger", price: 120 },
        { name: "Pizza", price: 180 },
        { name: "Pasta", price: 150 }
    ],
    tables: Array.from({ length: 8 }, (_, i) => ({
        id: i + 1,
        status: [2, 5, 7].includes(i + 1) ? "Occupied" : "Available"
    })),
    orders: [],
    inventory: [
        { name: "Tomatoes", quantity: 20 },
        { name: "Cheese", quantity: 4 },
        { name: "Chicken", quantity: 15 },
        { name: "Flour", quantity: 3 },
        { name: "Potatoes", quantity: 30 }
    ],
    nextOrderId: 1
};

function loadData() {
    try {
        const saved = localStorage.getItem("rmsData");
        return saved ? JSON.parse(saved) : structuredClone(defaultData);
    } catch {
        return structuredClone(defaultData);
    }
}

let data = loadData();

const foods = data.foods;
const tables = data.tables;
const orders = data.orders;
const inventory = data.inventory;

function saveData() {
    data.nextOrderId = nextOrderId;
    localStorage.setItem("rmsData", JSON.stringify(data));
}

let nextOrderId = data.nextOrderId || 1;

function money(amount) {
    return Number(amount).toLocaleString("en-EG") + " EGP";
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}

function emptyRow(message, columns) {
    return `<tr><td class="empty" colspan="${columns}">${message}</td></tr>`;
}

// NAVIGATION
function showSection(id) {
    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.toggle("active", section.id === id);
    });

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.section === id);
    });

    const link = document.querySelector(
        `.nav-link[data-section="${id}"]`
    );

    $("pageTitle").textContent = link
        ? link.querySelector("span").textContent
        : "Dashboard";
}

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        const id = link.dataset.section;
        showSection(id);
        history.replaceState(null, "", `#${id}`);
    });
});

// MENU
function displayFoods() {
    $("foodList").innerHTML = foods.length
        ? foods.map((food, i) => `
            <tr>
                <td>${escapeHTML(food.name)}</td>
                <td>${money(food.price)}</td>
                <td><button class="btn danger small" onclick="deleteFood(${i})">Delete</button></td>
            </tr>
        `).join("")
        : emptyRow("No menu items added yet.", 3);

    $("menuCount").textContent = `${foods.length} items`;
    displayOrderOptions();
}

$("foodForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = $("foodName").value.trim();
    const price = Number($("foodPrice").value);

    if (!name || !Number.isFinite(price) || price <= 0) {
        alert("Enter a valid food name and price.");
        return;
    }

    if (foods.some(f => f.name.toLowerCase() === name.toLowerCase())) {
        alert("This food item already exists.");
        return;
    }

    foods.push({ name, price });
    $("foodForm").reset();
    saveData();
    renderAll();
});

function deleteFood(index) {
    if (!foods[index]) return;
    if (!confirm(`Delete ${foods[index].name}?`)) return;

    foods.splice(index, 1);
    saveData();
    renderAll();
}

// TABLES
function displayTables() {
    $("tablesContainer").innerHTML = tables.map((table, index) => `
        <div class="table-card">
            <h3>Table ${table.id}</h3>
            <p class="${table.status === "Available" ? "available" : "occupied"}">
                ${table.status}
            </p>
            <button class="btn secondary" onclick="changeTableStatus(${index})">
                Change Status
            </button>
        </div>
    `).join("");
}

function changeTableStatus(index) {
    const table = tables[index];
    if (!table) return;

    if (table.status === "Occupied" &&
        orders.some(o => o.table === table.id && o.status === "Pending")) {
        alert("This table has a pending order. Complete its payment first.");
        return;
    }

    table.status = table.status === "Available" ? "Occupied" : "Available";
    saveData();
    renderAll();
}

// ORDER OPTIONS
function displayOrderOptions() {
    const tableSelect = $("orderTable");
    const foodSelect = $("orderFood");

    const previousTable = tableSelect.value;
    const previousFood = foodSelect.value;

    tableSelect.innerHTML = '<option value="">Select available table</option>';

    tables.filter(t => t.status === "Available").forEach(table => {
        tableSelect.innerHTML += `
            <option value="${table.id}">Table ${table.id}</option>
        `;
    });

    foodSelect.innerHTML = '<option value="">Select food item</option>';

    foods.forEach(food => {
        foodSelect.innerHTML += `
            <option value="${escapeHTML(food.name)}">
                ${escapeHTML(food.name)} - ${money(food.price)}
            </option>
        `;
    });

    tableSelect.value = previousTable;
    foodSelect.value = previousFood;
}

// ORDERS
$("orderForm").addEventListener("submit", event => {
    event.preventDefault();

    const tableId = Number($("orderTable").value);
    const foodName = $("orderFood").value;
    const quantity = Number($("orderQuantity").value);

    const table = tables.find(t => t.id === tableId);
    const food = foods.find(f => f.name === foodName);

    if (!table || table.status !== "Available" || !food ||
        !Number.isInteger(quantity) || quantity < 1) {
        alert("Please select an available table, food item and valid quantity.");
        return;
    }

    orders.push({
        id: nextOrderId++,
        table: tableId,
        food: foodName,
        quantity,
        total: food.price * quantity,
        status: "Pending"
    });

    table.status = "Occupied";
    $("orderForm").reset();
    $("orderQuantity").value = 1;

    saveData();
    renderAll();
    alert("Order created successfully!");
});

function displayOrders() {
    $("orderList").innerHTML = orders.length
        ? orders.map(order => `
            <tr>
                <td>#${order.id}</td>
                <td>Table ${order.table}</td>
                <td>${escapeHTML(order.food)}</td>
                <td>${order.quantity}</td>
                <td>${money(order.total)}</td>
                <td><span class="tag ${order.status.toLowerCase()}">${order.status}</span></td>
            </tr>
        `).join("")
        : emptyRow("No orders have been created yet.", 6);

    $("dashboardRecentOrders").innerHTML = orders.length
        ? [...orders].slice(-5).reverse().map(order => `
            <tr>
                <td>#${order.id}</td>
                <td>Table ${order.table}</td>
                <td>${escapeHTML(order.food)}</td>
                <td>${money(order.total)}</td>
                <td><span class="tag ${order.status.toLowerCase()}">${order.status}</span></td>
            </tr>
        `).join("")
        : emptyRow("No recent orders.", 5);
}

// BILLING
function displayBills() {
    $("billingList").innerHTML = orders.length
        ? orders.map((order, index) => `
            <tr>
                <td>#${order.id}</td>
                <td>Table ${order.table}</td>
                <td>${money(order.total)}</td>
                <td><span class="tag ${order.status.toLowerCase()}">${order.status}</span></td>
                <td>
                    ${order.status === "Pending"
                        ? `<button class="btn primary small" onclick="payOrder(${index})">Pay Now</button>`
                        : "Paid"}
                </td>
            </tr>
        `).join("")
        : emptyRow("There are no bills yet.", 5);
}

function payOrder(index) {
    const order = orders[index];
    if (!order || order.status === "Paid") return;

    if (!confirm(`Confirm payment of ${money(order.total)} for Order #${order.id}?`)) {
        return;
    }

    order.status = "Paid";

    const anotherPendingOrder = orders.some(
        o => o.table === order.table && o.status === "Pending"
    );

    if (!anotherPendingOrder) {
        const table = tables.find(t => t.id === order.table);
        if (table) table.status = "Available";
    }

    saveData();
    renderAll();
    alert("Payment recorded successfully!");
}

// INVENTORY
function displayInventory() {
    $("inventoryList").innerHTML = inventory.length
        ? inventory.map((item, index) => {
            const low = item.quantity <= 5;

            return `
                <tr>
                    <td>${escapeHTML(item.name)}</td>
                    <td>${item.quantity}</td>
                    <td>
                        <span class="tag ${low ? "pending" : "paid"}">
                            ${low ? "Low Stock" : "Available"}
                        </span>
                    </td>
                    <td>
                        <button class="btn secondary small" onclick="restockItem(${index})">Restock +5</button>
                        <button class="btn danger small" onclick="deleteInventoryItem(${index})">Delete</button>
                    </td>
                </tr>
            `;
        }).join("")
        : emptyRow("No inventory items added yet.", 4);
}

$("inventoryForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = $("itemName").value.trim();
    const quantityInput = $("itemQuantity").value;
    const quantity = Number(quantityInput);

    if (!name || quantityInput === "" ||
        !Number.isInteger(quantity) || quantity < 0) {
        alert("Enter a valid ingredient name and quantity.");
        return;
    }

    if (inventory.some(item => item.name.toLowerCase() === name.toLowerCase())) {
        alert("This ingredient already exists.");
        return;
    }

    inventory.push({ name, quantity });
    $("inventoryForm").reset();

    saveData();
    renderAll();
});

function restockItem(index) {
    if (!inventory[index]) return;
    inventory[index].quantity += 5;
    saveData();
    renderAll();
}

function deleteInventoryItem(index) {
    if (!inventory[index]) return;
    if (!confirm(`Delete ${inventory[index].name}?`)) return;

    inventory.splice(index, 1);
    saveData();
    renderAll();
}

// REPORTS
function displayReports() {
    const revenue = orders
        .filter(o => o.status === "Paid")
        .reduce((sum, o) => sum + o.total, 0);

    const available = tables.filter(t => t.status === "Available").length;
    const occupied = tables.filter(t => t.status === "Occupied").length;
    const lowStock = inventory.filter(i => i.quantity <= 5).length;

    $("dashboardOrders").textContent = orders.length;
    $("dashboardRevenue").textContent = money(revenue);
    $("dashboardAvailable").textContent = available;
    $("dashboardLowStock").textContent = lowStock;

    $("reportRevenue").textContent = money(revenue);
    $("reportOrders").textContent = orders.length;
    $("reportAvailable").textContent = available;
    $("reportOccupied").textContent = occupied;
    $("reportLowStock").textContent = lowStock;

    const sales = {};

    orders.forEach(order => {
        sales[order.food] = (sales[order.food] || 0) + order.quantity;
    });

    const sorted = Object.entries(sales).sort((a, b) => b[1] - a[1]);

    $("bestSellingList").innerHTML = sorted.length
        ? sorted.map(([name, quantity]) => `
            <tr><td>${escapeHTML(name)}</td><td>${quantity}</td></tr>
        `).join("")
        : emptyRow("No sales data available yet.", 2);
}

$("refreshReports").addEventListener("click", displayReports);

// RENDER EVERYTHING
function renderAll() {
    displayFoods();
    displayTables();
    displayOrders();
    displayBills();
    displayInventory();
    displayReports();
}

renderAll();

const initialSection = location.hash.slice(1);
if (document.getElementById(initialSection)?.classList.contains("page-section")) {
    showSection(initialSection);
} else {
    showSection("dashboard");
}

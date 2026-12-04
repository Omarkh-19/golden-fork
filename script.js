
// ======================================
// RESTAURANT MANAGEMENT SYSTEM
// COMPLETE JAVASCRIPT
// ======================================


// ======================================
// 1. MENU MANAGEMENT
// ======================================

let foods = [
    { name: "Burger", price: 120 },
    { name: "Pizza", price: 180 },
    { name: "Pasta", price: 150 }
];

function displayFoods() {
    const foodList = document.getElementById("foodList");
    foodList.innerHTML = "";

    foods.forEach((food, index) => {
        foodList.innerHTML += `
            <tr>
                <td>${food.name}</td>
                <td>${food.price}</td>
                <td>
                    <button onclick="deleteFood(${index})">Delete</button>
                </td>
            </tr>
        `;
    });
}

function addFood() {
    const name = document.getElementById("foodName").value.trim();
    const price = Number(document.getElementById("foodPrice").value);

    if (name === "" || price <= 0) {
        alert("Please enter a valid food name and price.");
        return;
    }

    foods.push({ name, price });

    document.getElementById("foodName").value = "";
    document.getElementById("foodPrice").value = "";

    displayFoods();
    displayOrderOptions();
    displayReports();
}

function deleteFood(index) {
    foods.splice(index, 1);

    displayFoods();
    displayOrderOptions();
    displayReports();
}


// ======================================
// 2. TABLE MANAGEMENT
// ======================================

let tables = [
    { id: 1, status: "Available" },
    { id: 2, status: "Occupied" },
    { id: 3, status: "Available" },
    { id: 4, status: "Available" },
    { id: 5, status: "Occupied" },
    { id: 6, status: "Available" },
    { id: 7, status: "Occupied" },
    { id: 8, status: "Available" }
];

function displayTables() {
    const container = document.getElementById("tablesContainer");
    container.innerHTML = "";

    tables.forEach((table, index) => {
        const color = table.status === "Available"
            ? "#27ae60"
            : "#e74c3c";

        container.innerHTML += `
            <div class="table-card">
                <h3>Table ${table.id}</h3>
                <p style="color:${color}">
                    ${table.status}
                </p>
                <button onclick="changeTableStatus(${index})">
                    Change Status
                </button>
            </div>
        `;
    });
}

function changeTableStatus(index) {
    tables[index].status =
        tables[index].status === "Available"
            ? "Occupied"
            : "Available";

    displayTables();
    displayOrderOptions();
    displayReports();
}


// ======================================
// 3. ORDER MANAGEMENT
// ======================================

let orders = [];
let nextOrderId = 1;

function displayOrderOptions() {
    const tableSelect = document.getElementById("orderTable");
    const foodSelect = document.getElementById("orderFood");

    const selectedTable = tableSelect.value;
    const selectedFood = foodSelect.value;

    tableSelect.innerHTML =
        '<option value="">Select Table</option>';

    tables.forEach(table => {
        if (table.status === "Available") {
            tableSelect.innerHTML += `
                <option value="${table.id}">
                    Table ${table.id}
                </option>
            `;
        }
    });

    foodSelect.innerHTML =
        '<option value="">Select Food</option>';

    foods.forEach(food => {
        foodSelect.innerHTML += `
            <option value="${food.name}">
                ${food.name} - ${food.price}
            </option>
        `;
    });

    if ([...tableSelect.options].some(option =>
        option.value === selectedTable
    )) {
        tableSelect.value = selectedTable;
    }

    if ([...foodSelect.options].some(option =>
        option.value === selectedFood
    )) {
        foodSelect.value = selectedFood;
    }
}

function addOrder() {
    const tableId = Number(
        document.getElementById("orderTable").value
    );

    const foodName =
        document.getElementById("orderFood").value;

    const quantity = Number(
        document.getElementById("orderQuantity").value
    );

    const food = foods.find(item => item.name === foodName);

    const tableIndex = tables.findIndex(
        table => table.id === tableId
    );

    if (!tableId || !food || quantity <= 0 ||
        tableIndex === -1 ||
        tables[tableIndex].status !== "Available") {
        alert("Please select an available table, food and valid quantity.");
        return;
    }

    const total = food.price * quantity;

    orders.push({
        id: nextOrderId++,
        table: tableId,
        food: foodName,
        quantity: quantity,
        total: total,
        status: "Pending"
    });

    tables[tableIndex].status = "Occupied";

    document.getElementById("orderQuantity").value = 1;

    displayTables();
    displayOrderOptions();
    displayOrders();
    displayBills();
    displayReports();
}

function displayOrders() {
    const orderList = document.getElementById("orderList");
    orderList.innerHTML = "";

    orders.forEach(order => {
        orderList.innerHTML += `
            <tr>
                <td>${order.id}</td>
                <td>${order.table}</td>
                <td>${order.food}</td>
                <td>${order.quantity}</td>
                <td>${order.total}</td>
                <td>${order.status}</td>
            </tr>
        `;
    });
}


// ======================================
// 4. BILLING & PAYMENTS
// ======================================

function displayBills() {
    const billingList = document.getElementById("billingList");
    billingList.innerHTML = "";

    orders.forEach((order, index) => {
        billingList.innerHTML += `
            <tr>
                <td>${order.id}</td>
                <td>${order.table}</td>
                <td>${order.total}</td>
                <td>${order.status}</td>
                <td>
                    ${
                        order.status === "Pending"
                        ? `<button onclick="payOrder(${index})">
                               Pay Now
                           </button>`
                        : "Paid"
                    }
                </td>
            </tr>
        `;
    });
}

function payOrder(index) {
    const order = orders[index];

    if (!order || order.status === "Paid") {
        return;
    }

    order.status = "Paid";

    const table = tables.find(
        item => item.id === order.table
    );

    if (table) {
        table.status = "Available";
    }

    displayOrders();
    displayBills();
    displayTables();
    displayOrderOptions();
    displayReports();
}


// ======================================
// 5. INVENTORY MANAGEMENT
// ======================================

let inventory = [
    { name: "Tomatoes", quantity: 20 },
    { name: "Cheese", quantity: 4 },
    { name: "Chicken", quantity: 15 },
    { name: "Flour", quantity: 3 },
    { name: "Potatoes", quantity: 30 }
];

function displayInventory() {
    const inventoryList =
        document.getElementById("inventoryList");

    inventoryList.innerHTML = "";

    inventory.forEach((item, index) => {
        const status = item.quantity <= 5
            ? "🔴 Low Stock"
            : "🟢 Available";

        inventoryList.innerHTML += `
            <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${status}</td>
                <td>
                    <button onclick="restockItem(${index})">
                        Restock +5
                    </button>

                    <button onclick="deleteInventoryItem(${index})">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    });
}

function addInventoryItem() {
    const name =
        document.getElementById("itemName").value.trim();

    const quantity = Number(
        document.getElementById("itemQuantity").value
    );

    if (name === "" ||
        document.getElementById("itemQuantity").value === "" ||
        quantity < 0) {
        alert("Please enter a valid ingredient and quantity.");
        return;
    }

    inventory.push({ name, quantity });

    document.getElementById("itemName").value = "";
    document.getElementById("itemQuantity").value = "";

    displayInventory();
    displayReports();
}

function restockItem(index) {
    inventory[index].quantity += 5;

    displayInventory();
    displayReports();
}

function deleteInventoryItem(index) {
    inventory.splice(index, 1);

    displayInventory();
    displayReports();
}


// ======================================
// 6. REPORTS & ANALYTICS
// ======================================

function displayReports() {

    // Calculate restaurant statistics

    const revenue = orders
        .filter(order => order.status === "Paid")
        .reduce((total, order) => total + order.total, 0);

    const totalOrders = orders.length;

    const availableTables = tables.filter(
        table => table.status === "Available"
    ).length;

    const occupiedTables = tables.filter(
        table => table.status === "Occupied"
    ).length;

    const lowStockItems = inventory.filter(
        item => item.quantity <= 5
    ).length;


    // Update Reports section

    document.getElementById("reportRevenue").textContent = revenue;
    document.getElementById("reportOrders").textContent = totalOrders;
    document.getElementById("reportAvailable").textContent = availableTables;
    document.getElementById("reportOccupied").textContent = occupiedTables;
    document.getElementById("reportLowStock").textContent = lowStockItems;


    // Update Dashboard cards

    document.getElementById("dashboardRevenue").textContent = revenue;
    document.getElementById("dashboardOrders").textContent = totalOrders;
    document.getElementById("dashboardAvailable").textContent = availableTables;
    document.getElementById("dashboardLowStock").textContent = lowStockItems;


    // Calculate best-selling food

    const foodSales = {};

    orders.forEach(order => {
        foodSales[order.food] =
            (foodSales[order.food] || 0) + order.quantity;
    });

    const bestSellingList =
        document.getElementById("bestSellingList");

    bestSellingList.innerHTML = "";

    const sortedFoods = Object.entries(foodSales)
        .sort((a, b) => b[1] - a[1]);

    if (sortedFoods.length === 0) {
        bestSellingList.innerHTML = `
            <tr>
                <td colspan="2">No sales yet</td>
            </tr>
        `;
    } else {
        sortedFoods.forEach(([food, quantity]) => {
            bestSellingList.innerHTML += `
                <tr>
                    <td>${food}</td>
                    <td>${quantity}</td>
                </tr>
            `;
        });
    }
}


// ======================================
// 7. START THE SYSTEM
// ======================================

displayFoods();
displayTables();
displayOrderOptions();
displayOrders();
displayBills();
displayInventory();
displayReports();

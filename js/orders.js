// ==========================================
// SHOPMATE - ORDERS MANAGEMENT
// JWT AUTHENTICATION ENABLED
// Backend: Spring Boot
// Database: MySQL
// ==========================================

const API_BASE_URL = "http://localhost:8081/api";

// JWT TOKEN
const token = localStorage.getItem("shopmateToken");

// USER DETAILS
const userName =
    localStorage.getItem("shopmateName") ||
    localStorage.getItem("shopmateUserName") ||
    "Business Owner";


// ==========================================
// GLOBAL VARIABLES
// ==========================================

let allOrders = [];


// ==========================================
// DOM ELEMENTS
// ==========================================

const ordersTableBody =
    document.getElementById("ordersTableBody");

const totalOrders =
    document.getElementById("totalOrders");

const pendingOrders =
    document.getElementById("pendingOrders");

const processingOrders =
    document.getElementById("processingOrders");

const completedOrders =
    document.getElementById("completedOrders");

const ordersCount =
    document.getElementById("ordersCount");

const searchOrders =
    document.getElementById("searchOrders");

const statusFilter =
    document.getElementById("statusFilter");

const sortOrders =
    document.getElementById("sortOrders");


// ==========================================
// JWT API HELPER
// ==========================================

async function apiRequest(url, options = {}) {

    const currentToken =
        localStorage.getItem("shopmateToken");

    if (!currentToken) {

        window.location.replace("login.html");

        throw new Error("Authentication token missing.");

    }

    const headers = {

        ...options.headers,

        "Authorization": "Bearer " + currentToken

    };


    const response = await fetch(url, {

        ...options,

        headers

    });


    const responseText = await response.text();


    // UNAUTHORIZED

    if (response.status === 401) {

        localStorage.removeItem("shopmateToken");

        localStorage.removeItem("shopmateRole");

        localStorage.removeItem("shopmateName");

        localStorage.removeItem("shopmateEmail");

        window.location.replace("login.html");

        throw new Error("Session expired. Please login again.");

    }


    // FORBIDDEN

    if (response.status === 403) {

        throw new Error(
            "Access denied. Only Business Owners can manage orders."
        );

    }


    // OTHER ERRORS

    if (!response.ok) {

        throw new Error(
            responseText || `HTTP Error: ${response.status}`
        );

    }


    if (!responseText) {

        return null;

    }


    try {

        return JSON.parse(responseText);

    } catch {

        return responseText;

    }

}


// ==========================================
// PAGE INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    if (!token) {

        alert("Please login first.");

        window.location.replace("login.html");

        return;

    }


    // USER INFORMATION

    const welcomeUser =
        document.getElementById("welcomeUser");

    const userAvatar =
        document.getElementById("userAvatar");


    if (welcomeUser) {

        welcomeUser.textContent =
            "Welcome, " + userName;

    }


    if (userAvatar) {

        userAvatar.textContent =
            userName.charAt(0).toUpperCase();

    }


    // LOAD ORDERS

    await loadOrders();

});


// ==========================================
// LOAD ORDERS
// ==========================================

async function loadOrders() {

    try {

        ordersTableBody.innerHTML = `

            <tr>

                <td colspan="7">

                    Loading orders...

                </td>

            </tr>

        `;


        // JWT IDENTIFIES BUSINESS OWNER

        // NO EMAIL PARAMETER REQUIRED

        const response = await apiRequest(

            `${API_BASE_URL}/orders/my-orders`

        );


        allOrders = Array.isArray(response)
            ? response
            : [];


        updateStatistics();

        filterOrders();


        console.log("Orders Loaded Successfully:", allOrders);


    } catch (error) {

        console.error("Orders Loading Error:", error);


        ordersTableBody.innerHTML = `

            <tr>

                <td colspan="7">

                    Unable to load orders.

                    <br><br>

                    ${escapeHTML(error.message)}

                </td>

            </tr>

        `;


        ordersCount.textContent =
            "Unable to load orders";

    }

}


// ==========================================
// DISPLAY ORDERS
// ==========================================

function displayOrders(orders) {

    ordersTableBody.innerHTML = "";


    if (!orders || orders.length === 0) {

        ordersTableBody.innerHTML = `

            <tr>

                <td colspan="7">

                    No orders found.

                </td>

            </tr>

        `;


        ordersCount.textContent =
            "Showing 0 orders";

        return;

    }


    orders.forEach(order => {

        const row = document.createElement("tr");


        // ORDER DATE

        const date = order.createdAt

            ? new Date(order.createdAt)
                .toLocaleDateString("en-IN")

            : "N/A";


        // PRODUCT

        const product =
            order.product?.productName || "N/A";


        // CUSTOMER

        const customer =
            order.customerName || "N/A";


        // AMOUNT

        const amount =
            Number(order.totalAmount || 0);


        // STATUS

        const status =
            String(order.status || "PENDING").toUpperCase();


        const validStatuses = [

            "PENDING",
            "ACCEPTED",
            "REJECTED",
            "PROCESSING",
            "SHIPPED",
            "DELIVERED",
            "CANCELLED"

        ];


        const safeStatus =
            validStatuses.includes(status)
                ? status
                : "PENDING";


        // CREATE ROW

        row.innerHTML = `

            <td>

                #${escapeHTML(order.id)}

            </td>


            <td>

                ${escapeHTML(customer)}

                <br>

                <small>

                    ${escapeHTML(order.customerEmail || "")}

                </small>

            </td>


            <td>

                ${escapeHTML(product)}

                <br>

                <small>

                    Quantity: ${escapeHTML(order.quantity)}

                </small>

            </td>


            <td>

                ${escapeHTML(date)}

            </td>


            <td>

                ₹${amount.toFixed(2)}

            </td>


            <td>

                <span class="status-badge ${safeStatus.toLowerCase()}">

                    ${escapeHTML(safeStatus)}

                </span>

            </td>


            <td>

                <select

                    class="order-status-select"

                    data-id="${escapeHTML(order.id)}"

                    data-old-status="${escapeHTML(safeStatus)}"

                    aria-label="Update order status"

                    ${isFinalStatus(safeStatus) ? "disabled" : ""}

                >

                    ${getStatusOptions(safeStatus)}

                </select>

            </td>

        `;


        ordersTableBody.appendChild(row);

    });


    ordersCount.textContent =
        `Showing ${orders.length} orders`;

}


// ==========================================
// FINAL STATUS CHECK
// ==========================================

function isFinalStatus(status) {

    return [

        "DELIVERED",
        "REJECTED",
        "CANCELLED"

    ].includes(status);

}


// ==========================================
// STATUS OPTIONS
// ==========================================

function getStatusOptions(currentStatus) {

    const statuses = [

        "PENDING",
        "ACCEPTED",
        "REJECTED",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED"

    ];


    return statuses.map(status => {

        return `

            <option

                value="${status}"

                ${currentStatus === status ? "selected" : ""}

            >

                ${status}

            </option>

        `;

    }).join("");

}


// ==========================================
// UPDATE ORDER STATISTICS
// ==========================================

function updateStatistics() {

    totalOrders.textContent =
        allOrders.length;


    pendingOrders.textContent =

        allOrders.filter(order =>

            String(order.status).toUpperCase() === "PENDING"

        ).length;


    processingOrders.textContent =

        allOrders.filter(order =>

            String(order.status).toUpperCase() === "PROCESSING"

        ).length;


    completedOrders.textContent =

        allOrders.filter(order =>

            String(order.status).toUpperCase() === "DELIVERED"

        ).length;

}


// ==========================================
// SEARCH ORDERS
// ==========================================

searchOrders.addEventListener("input", filterOrders);


// ==========================================
// FILTER ORDERS
// ==========================================

statusFilter.addEventListener("change", filterOrders);


// ==========================================
// SORT ORDERS
// ==========================================

sortOrders.addEventListener("change", filterOrders);


// ==========================================
// SEARCH + FILTER + SORT
// ==========================================

function filterOrders() {

    let filtered = [...allOrders];


    const searchValue =
        searchOrders.value.toLowerCase().trim();


    const selectedStatus =
        statusFilter.value;


    // SEARCH

    filtered = filtered.filter(order => {

        const customer =
            (order.customerName || "").toLowerCase();


        const email =
            (order.customerEmail || "").toLowerCase();


        const product =
            (order.product?.productName || "").toLowerCase();


        const orderId =
            String(order.id || "").toLowerCase();


        const orderNumber =
            (order.orderNumber || "").toLowerCase();


        return (

            customer.includes(searchValue) ||

            email.includes(searchValue) ||

            product.includes(searchValue) ||

            orderId.includes(searchValue) ||

            orderNumber.includes(searchValue)

        );

    });


    // STATUS FILTER

    if (selectedStatus) {

        filtered = filtered.filter(order =>

            String(order.status).toUpperCase() === selectedStatus

        );

    }


    // SORTING

    const sortValue = sortOrders.value;


    if (sortValue === "newest") {

        filtered.sort((a, b) =>

            new Date(b.createdAt) - new Date(a.createdAt)

        );

    }


    else if (sortValue === "oldest") {

        filtered.sort((a, b) =>

            new Date(a.createdAt) - new Date(b.createdAt)

        );

    }


    else if (sortValue === "highest") {

        filtered.sort((a, b) =>

            Number(b.totalAmount || 0) -
            Number(a.totalAmount || 0)

        );

    }


    else if (sortValue === "lowest") {

        filtered.sort((a, b) =>

            Number(a.totalAmount || 0) -
            Number(b.totalAmount || 0)

        );

    }


    displayOrders(filtered);

}


// ==========================================
// UPDATE ORDER STATUS
// ==========================================

ordersTableBody.addEventListener("change", async function (event) {

    if (!event.target.classList.contains("order-status-select")) {

        return;

    }


    const select = event.target;


    const orderId =
        select.dataset.id;


    const oldStatus =
        select.dataset.oldStatus;


    const newStatus =
        select.value;


    if (oldStatus === newStatus) {

        return;

    }


    try {

        select.disabled = true;


        // UPDATE STATUS API

        await apiRequest(

            `${API_BASE_URL}/orders/${encodeURIComponent(orderId)}/status`,

            {

                method: "PUT",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify({

                    status: newStatus

                })

            }

        );


        alert(

            `Order #${orderId} status updated to ${newStatus}`

        );


        // RELOAD ORDERS

        await loadOrders();


    } catch (error) {

        console.error("Status Update Error:", error);


        alert(

            "Unable to update order status: " + error.message

        );


        // RESTORE PREVIOUS STATUS

        select.value = oldStatus;

        select.disabled = false;

    }

});


// ==========================================
// REFRESH ORDERS
// ==========================================

async function refreshOrders() {

    await loadOrders();

}


// ==========================================
// HTML SAFETY
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {

            "&": "&amp;",

            "<": "&lt;",

            ">": "&gt;",

            '"': "&quot;",

            "'": "&#039;"

        };


        return entities[character];

    });

}


// ==========================================
// LOGOUT
// ==========================================

function logoutShopMate() {

    localStorage.removeItem("shopmateToken");

    localStorage.removeItem("shopmateRole");

    localStorage.removeItem("shopmateName");

    localStorage.removeItem("shopmateEmail");

    localStorage.removeItem("shopmateUserName");

    localStorage.removeItem("shopmateUserEmail");


    window.location.replace("login.html");

}
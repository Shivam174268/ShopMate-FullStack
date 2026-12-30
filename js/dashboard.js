// ==========================================
// SHOPMATE - BUSINESS OWNER DASHBOARD
// ==========================================

const API_BASE_URL = "http://localhost:8081/api";

// ==========================================
// LOCAL STORAGE
// ==========================================

let token = localStorage.getItem("shopmateToken");
let userName = localStorage.getItem("userName");
let userEmail = localStorage.getItem("email");
let userRole = localStorage.getItem("userRole");

let currentBusinessId = null;

let monthlyRevenueChart = null;
let businessRevenueChart = null;


// ==========================================
// DOM ELEMENTS
// ==========================================

const welcomeUser = document.getElementById("welcomeUser");
const userAvatar = document.getElementById("userAvatar");
const dashboardWelcome = document.getElementById("dashboardWelcome");

const totalBusinesses = document.getElementById("totalBusinesses");
const totalProducts = document.getElementById("totalProducts");
const totalOrders = document.getElementById("totalOrders");
const totalReviews = document.getElementById("totalReviews");

const recentActivity = document.getElementById("recentActivity");

const totalRevenue = document.getElementById("totalRevenue");
const monthlyRevenue = document.getElementById("monthlyRevenue");
const deliveredOrders = document.getElementById("deliveredOrders");

const analyticsStatus = document.getElementById("analyticsStatus");
const refreshRevenueBtn = document.getElementById("refreshRevenueBtn");

const logoutBtn = document.getElementById("logoutBtn");


// ==========================================
// PAGE INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    if (!token || !userName || userRole !== "BUSINESS_OWNER") {
        logoutUser(false);
        return;
    }

    if (welcomeUser) {
        welcomeUser.textContent = userName;
    }

    if (dashboardWelcome) {
        dashboardWelcome.textContent = `Welcome back, ${userName}!`;
    }

    if (userAvatar) {
        userAvatar.textContent = userName.charAt(0).toUpperCase();
    }

    loadDashboard();

});


// ==========================================
// API REQUEST FUNCTION
// ==========================================

async function apiRequest(endpoint, options = {}) {

    const headers = {
        ...options.headers,
        "Authorization": `Bearer ${token}`
    };

    if (options.body) {
        headers["Content-Type"] = "application/json";
    }

    try {

        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                ...options,
                headers: headers
            }
        );

        const responseText = await response.text();

        let data;

        try {
            data = responseText ? JSON.parse(responseText) : null;
        } catch {
            data = responseText;
        }

        if (response.status === 401 || response.status === 403) {

            console.error("Authentication or authorization error:", data);

            alert("Your session has expired or access is denied. Please login again.");

            logoutUser(false);

            throw new Error("Unauthorized access");
        }

        if (!response.ok) {

            const message =
                typeof data === "string"
                    ? data
                    : data?.message || "Something went wrong";

            throw new Error(message);
        }

        return data;

    } catch (error) {

        console.error(`API Error (${endpoint}):`, error);

        throw error;
    }
}


// ==========================================
// NORMALIZE API LIST RESPONSE
// ==========================================

function normalizeList(data) {

    if (Array.isArray(data)) {
        return data;
    }

    if (!data) {
        return [];
    }

    if (Array.isArray(data.data)) {
        return data.data;
    }

    if (Array.isArray(data.content)) {
        return data.content;
    }

    if (Array.isArray(data.businesses)) {
        return data.businesses;
    }

    if (Array.isArray(data.products)) {
        return data.products;
    }

    if (Array.isArray(data.orders)) {
        return data.orders;
    }

    if (Array.isArray(data.reviews)) {
        return data.reviews;
    }

    return [];
}


// ==========================================
// GET BUSINESS ID
// ==========================================

function getBusinessId(business) {

    return (
        business?.businessId ||
        business?.id ||
        business?.business_id ||
        null
    );
}


// ==========================================
// LOAD COMPLETE DASHBOARD
// ==========================================

async function loadDashboard() {

    try {

        // Load dashboard data independently.
        const results = await Promise.allSettled([

            apiRequest("/business/my-business"),

            apiRequest("/products/my-products"),

            apiRequest("/orders/my-orders"),

            apiRequest("/orders/statistics")

        ]);

        // ----------------------------------
        // BUSINESSES
        // ----------------------------------

        let businesses = [];

        if (results[0].status === "fulfilled") {

            businesses = normalizeList(results[0].value);

            if (totalBusinesses) {
                totalBusinesses.textContent = businesses.length;
            }

            if (businesses.length > 0) {

                currentBusinessId = getBusinessId(businesses[0]);

            }

        } else {

            console.error("Business loading failed:", results[0].reason);

            if (totalBusinesses) {
                totalBusinesses.textContent = "0";
            }
        }


        // ----------------------------------
        // PRODUCTS
        // ----------------------------------

        let products = [];

        if (results[1].status === "fulfilled") {

            products = normalizeList(results[1].value);

            if (totalProducts) {
                totalProducts.textContent = products.length;
            }

        } else {

            console.error("Products loading failed:", results[1].reason);

            if (totalProducts) {
                totalProducts.textContent = "0";
            }
        }


        // ----------------------------------
        // ORDERS
        // ----------------------------------

        let orders = [];

        if (results[2].status === "fulfilled") {

            orders = normalizeList(results[2].value);

            if (totalOrders) {
                totalOrders.textContent = orders.length;
            }

            displayRecentActivity(orders);

        } else {

            console.error("Orders loading failed:", results[2].reason);

            if (totalOrders) {
                totalOrders.textContent = "0";
            }
        }


        // ----------------------------------
        // ORDER STATISTICS
        // ----------------------------------

        if (results[3].status === "fulfilled") {

            displayStatistics(results[3].value);

        } else {

            console.error("Statistics loading failed:", results[3].reason);
        }


        // ----------------------------------
        // REVIEWS
        // ----------------------------------

        if (currentBusinessId) {

            await loadReviews(currentBusinessId);

        } else {

            if (totalReviews) {
                totalReviews.textContent = "0";
            }
        }


        // ----------------------------------
        // REVENUE ANALYTICS
        // ----------------------------------

        await loadRevenueAnalytics();

    } catch (error) {

        console.error("Dashboard loading error:", error);
    }
}


// ==========================================
// DISPLAY ORDER STATISTICS
// ==========================================

function displayStatistics(data) {

    if (!data) {
        return;
    }

    const total = data.totalOrders ?? 0;
    const pending = data.pendingOrders ?? 0;
    const accepted = data.acceptedOrders ?? 0;
    const delivered = data.deliveredOrders ?? 0;

    if (totalOrders) {
        totalOrders.textContent = total;
    }

    if (deliveredOrders) {
        deliveredOrders.textContent = delivered;
    }

    const pendingElement = document.getElementById("pendingOrders");
    const acceptedElement = document.getElementById("acceptedOrders");

    if (pendingElement) {
        pendingElement.textContent = pending;
    }

    if (acceptedElement) {
        acceptedElement.textContent = accepted;
    }
}


// ==========================================
// LOAD REVIEWS
// ==========================================

async function loadReviews(businessId) {

    try {

        const data = await apiRequest(
            `/reviews/business/${businessId}`
        );

        const reviews = normalizeList(data);

        if (totalReviews) {
            totalReviews.textContent = reviews.length;
        }

    } catch (error) {

        console.error("Reviews loading failed:", error);

        if (totalReviews) {
            totalReviews.textContent = "0";
        }
    }
}


// ==========================================
// LOAD REVENUE ANALYTICS
// ==========================================

async function loadRevenueAnalytics() {

    try {

        if (analyticsStatus) {
            analyticsStatus.textContent = "Loading analytics...";
        }

        const data = await apiRequest(
            "/orders/revenue-analytics"
        );

        if (!data) {
            throw new Error("No revenue data received");
        }

        displayRevenueAnalytics(data);

        if (analyticsStatus) {
            analyticsStatus.textContent = "Analytics updated successfully";
        }

    } catch (error) {

        console.error("Revenue analytics error:", error);

        if (analyticsStatus) {
            analyticsStatus.textContent = "Unable to load revenue analytics";
        }
    }
}


// ==========================================
// DISPLAY REVENUE ANALYTICS
// ==========================================

function displayRevenueAnalytics(data) {

    // Revenue values
    const revenue =
        data.totalRevenue ??
        data.revenue ??
        0;

    const monthly =
        data.monthlyRevenue ??
        data.currentMonthRevenue ??
        0;

    const delivered =
        data.deliveredOrders ??
        0;

    if (totalRevenue) {
        totalRevenue.textContent = formatCurrency(revenue);
    }

    if (monthlyRevenue) {
        monthlyRevenue.textContent = formatCurrency(monthly);
    }

    if (deliveredOrders) {
        deliveredOrders.textContent = delivered;
    }

    // Monthly chart data
    const monthlyData =
        data.monthlyBreakdown ??
        data.monthlyRevenueData ??
        data.monthlyData ??
        [];

    if (Array.isArray(monthlyData) && monthlyData.length > 0) {
        displayMonthlyRevenueChart(monthlyData);
    }

    // Business-wise chart data
    const businessData =
        data.businessWiseRevenue ??
        data.businessRevenue ??
        [];

    if (Array.isArray(businessData) && businessData.length > 0) {
        displayBusinessRevenueChart(businessData);
    }
}


// ==========================================
// MONTHLY REVENUE CHART
// ==========================================

function displayMonthlyRevenueChart(data) {

    const canvas =
        document.getElementById("monthlyRevenueChart") ||
        document.getElementById("revenueChart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    const labels = data.map(item =>
        item.month ||
        item.monthName ||
        item.label ||
        ""
    );

    const values = data.map(item =>
        Number(
            item.revenue ??
            item.totalRevenue ??
            item.amount ??
            0
        )
    );

    if (monthlyRevenueChart) {
        monthlyRevenueChart.destroy();
    }

    monthlyRevenueChart = new Chart(canvas, {

        type: "line",

        data: {
            labels: labels,

            datasets: [{
                label: "Monthly Revenue",

                data: values,

                borderWidth: 3,

                tension: 0.4,

                fill: true
            }]
        },

        options: {
            responsive: true,

            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: true
                }
            },

            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}


// ==========================================
// BUSINESS-WISE REVENUE CHART
// ==========================================

function displayBusinessRevenueChart(data) {

    const canvas =
        document.getElementById("businessRevenueChart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    const labels = data.map(item =>
        item.businessName ||
        item.name ||
        "Business"
    );

    const values = data.map(item =>
        Number(
            item.revenue ??
            item.totalRevenue ??
            item.amount ??
            0
        )
    );

    if (businessRevenueChart) {
        businessRevenueChart.destroy();
    }

    businessRevenueChart = new Chart(canvas, {

        type: "bar",

        data: {
            labels: labels,

            datasets: [{
                label: "Business Revenue",

                data: values,

                borderWidth: 1
            }]
        },

        options: {
            responsive: true,

            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: true
                }
            },

            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}


// ==========================================
// FORMAT CURRENCY
// ==========================================

function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {

        style: "currency",

        currency: "INR",

        maximumFractionDigits: 2

    }).format(Number(amount) || 0);
}


// ==========================================
// RECENT ORDER ACTIVITY
// ==========================================

function displayRecentActivity(orders) {

    if (!recentActivity) {
        return;
    }

    recentActivity.innerHTML = "";

    if (!orders || orders.length === 0) {

        recentActivity.innerHTML = `
            <p class="empty-message">
                No recent orders available.
            </p>
        `;

        return;
    }

    const recentOrders = [...orders].slice(0, 5);

    recentOrders.forEach(order => {

        const orderId =
            order.orderId ||
            order.id ||
            "N/A";

        const customerName =
            order.customerName ||
            "Customer";

        const productName =
            order.product?.productName ||
            order.productName ||
            "Product";

        const amount =
            order.totalAmount ??
            order.amount ??
            0;

        const status =
            order.status ||
            "Pending";

        const activity = document.createElement("div");

        activity.className = "activity-item";

        activity.innerHTML = `
            <div class="activity-info">
                <h4>Order #${orderId}</h4>

                <p>
                    ${escapeHTML(customerName)}
                    ordered
                    ${escapeHTML(productName)}
                </p>

                <span class="order-status">
                    ${escapeHTML(status)}
                </span>
            </div>

            <div class="activity-amount">
                ${formatCurrency(amount)}
            </div>
        `;

        recentActivity.appendChild(activity);

    });
}


// ==========================================
// PREVENT HTML INJECTION
// ==========================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function (character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


// ==========================================
// REFRESH REVENUE ANALYTICS
// ==========================================

if (refreshRevenueBtn) {

    refreshRevenueBtn.addEventListener("click", function () {

        loadRevenueAnalytics();

    });
}


// ==========================================
// LOGOUT
// ==========================================

function logoutUser(showMessage = true) {

    localStorage.removeItem("shopmateToken");
    localStorage.removeItem("userName");
    localStorage.removeItem("email");
    localStorage.removeItem("userRole");
    localStorage.removeItem("loggedIn");

    if (showMessage) {
        alert("You have been logged out successfully.");
    }

    window.location.href = "index.html";
}


if (logoutBtn) {

    logoutBtn.addEventListener("click", function () {

        logoutUser(true);

    });
}


// ==========================================
// WINDOW RESIZE
// ==========================================

window.addEventListener("resize", function () {

    if (monthlyRevenueChart) {
        monthlyRevenueChart.resize();
    }

    if (businessRevenueChart) {
        businessRevenueChart.resize();
    }

});
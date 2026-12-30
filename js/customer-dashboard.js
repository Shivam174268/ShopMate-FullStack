// ==========================================
// SHOPMATE - CUSTOMER DASHBOARD
// EXISTING FEATURES + MY ORDERS INTEGRATION
// ==========================================

const API_BASE_URL = "http://localhost:8081/api";

// ==========================================
// USER AUTHENTICATION
// ==========================================

const token = localStorage.getItem("shopmateToken");
const userName = localStorage.getItem("shopmateUserName");
const userEmail = localStorage.getItem("shopmateUserEmail");
const userRole = localStorage.getItem("shopmateRole");

if (!token || userRole !== "CUSTOMER") {
    window.location.href = "login.html";
}


// ==========================================
// API REQUEST FUNCTION
// ==========================================

async function apiRequest(endpoint, options = {}) {

    const response = await fetch(API_BASE_URL + endpoint, {

        ...options,

        headers: {

            "Authorization": "Bearer " + token,

            "Content-Type": "application/json",

            ...(options.headers || {})

        }

    });

    const responseText = await response.text();

    if (response.status === 401 || response.status === 403) {

        throw new Error(
            "Authentication failed. Please login again."
        );

    }

    if (!response.ok) {

        throw new Error(
            responseText || "API request failed: " + response.status
        );

    }

    if (!responseText) return null;

    try {

        return JSON.parse(responseText);

    } catch {

        return responseText;

    }

}


// ==========================================
// CUSTOMER PROFILE
// ==========================================

const customerNameElement =
    document.getElementById("customerName");

const profileNameElement =
    document.getElementById("profileName");

const profileEmailElement =
    document.getElementById("profileEmail");

const welcomeCustomer =
    document.getElementById("welcomeCustomer");


if (customerNameElement) {
    customerNameElement.textContent = userName || "Customer";
}

if (profileNameElement) {
    profileNameElement.textContent = userName || "Not available";
}

if (profileEmailElement) {
    profileEmailElement.textContent = userEmail || "Not available";
}

if (welcomeCustomer) {

    welcomeCustomer.textContent =
        "Welcome to ShopMate, " + (userName || "Customer") + "!";

}


// ==========================================
// LOGOUT
// ==========================================

const logoutButton = document.getElementById("logoutBtn");

if (logoutButton) {

    logoutButton.addEventListener("click", function () {

        localStorage.removeItem("shopmateToken");
        localStorage.removeItem("shopmateUserName");
        localStorage.removeItem("shopmateUserEmail");
        localStorage.removeItem("shopmateRole");
        localStorage.removeItem("shopmateLoggedIn");

        window.location.href = "login.html";

    });

}


// ==========================================
// SIDEBAR NAVIGATION
// ==========================================

document.querySelectorAll(".customer-sidebar a").forEach(link => {

    link.addEventListener("click", function (event) {

        const targetId = this.getAttribute("href");

        if (targetId && targetId.startsWith("#")) {

            const targetSection = document.querySelector(targetId);

            if (targetSection) {

                event.preventDefault();

                targetSection.scrollIntoView({
                    behavior: "smooth"
                });

            }

        }

    });

});


// ==========================================
// COMMON MESSAGE FUNCTION
// ==========================================

function showMessage(element, message) {

    if (element) {
        element.textContent = message;
    }

}


// ==========================================
// BUSINESS RESULTS
// ==========================================

const businessResults =
    document.getElementById("businessResults");


function renderBusinesses(businesses, container) {

    if (!container) return;

    container.replaceChildren();

    if (!businesses || businesses.length === 0) {

        showMessage(container, "No businesses found.");

        return;

    }

    businesses.forEach(business => {

        const card = document.createElement("div");

        card.className = "business-card";

        const heading = document.createElement("h3");

        heading.textContent =
            business.businessName || "Unnamed Business";

        const category = document.createElement("p");

        category.textContent =
            "Category: " + (business.category || "N/A");

        const city = document.createElement("p");

        city.textContent =
            "City: " + (business.city || "N/A");

        const address = document.createElement("p");

        address.textContent =
            "Address: " + (business.address || "N/A");

        const button = document.createElement("button");

        button.textContent = "View Details";

        button.addEventListener("click", function () {

            loadBusinessDetails(business.id);

        });

        card.appendChild(heading);
        card.appendChild(category);
        card.appendChild(city);
        card.appendChild(address);
        card.appendChild(button);

        container.appendChild(card);

    });

}


// ==========================================
// LOAD ALL BUSINESSES
// ==========================================

async function loadAllBusinesses() {

    try {

        showMessage(businessResults, "Loading businesses...");

        const businesses =
            await apiRequest("/business/all");

        renderBusinesses(businesses, businessResults);

    } catch (error) {

        console.error(error);

        showMessage(businessResults, error.message);

    }

}


// ==========================================
// SEARCH BUSINESSES
// ==========================================

const searchButton =
    document.getElementById("searchBtn");

if (searchButton) {

    searchButton.addEventListener("click", searchBusinesses);

}


async function searchBusinesses() {

    const searchInput =
        document.getElementById("businessSearch");

    const locationInput =
        document.getElementById("searchLocation");

    const keyword = searchInput.value.trim();

    const location = locationInput.value.trim();

    if (!keyword && !location) {

        loadAllBusinesses();

        return;

    }

    try {

        showMessage(businessResults, "Searching businesses...");

        const searchTerm = keyword || location;

        const endpoint =
            "/business/search?keyword=" +
            encodeURIComponent(searchTerm);

        let businesses = await apiRequest(endpoint);

        if (!Array.isArray(businesses)) {
            businesses = [];
        }

        if (keyword && location) {

            const locationText = location.toLowerCase();

            businesses = businesses.filter(business => {

                return (

                    (business.city || "")
                        .toLowerCase()
                        .includes(locationText)

                    ||

                    (business.address || "")
                        .toLowerCase()
                        .includes(locationText)

                );

            });

        }

        renderBusinesses(businesses, businessResults);

    } catch (error) {

        console.error(error);

        showMessage(businessResults, error.message);

    }

}


// ==========================================
// DYNAMIC BUSINESS CATEGORIES
// ==========================================

const categoryGrid =
    document.querySelector(".category-grid");


const categoryIcons = {

    "restaurants": "🍽️",
    "repair services": "🔧",
    "salon & beauty": "💇",
    "healthcare": "🏥",
    "education": "📚",
    "shopping": "🛒"

};


async function loadCategories() {

    try {

        const categories =
            await apiRequest("/business/categories");

        if (!categoryGrid) return;

        categoryGrid.replaceChildren();

        if (!categories || categories.length === 0) {

            showMessage(categoryGrid, "No categories available.");

            return;

        }

        categories.forEach(category => {

            const button = document.createElement("button");

            button.className = "category-card";

            button.dataset.category = category;

            const icon = document.createElement("span");

            icon.textContent =
                categoryIcons[category.toLowerCase()] || "🏪";

            const name = document.createElement("p");

            name.textContent = category;

            button.appendChild(icon);
            button.appendChild(name);

            button.addEventListener("click", function () {

                document.getElementById("businessSearch").value =
                    category;

                document.getElementById("search-business")
                    .scrollIntoView({ behavior: "smooth" });

                searchBusinesses();

            });

            categoryGrid.appendChild(button);

        });

    } catch (error) {

        console.error("Category Error:", error);

    }

}


// ==========================================
// BUSINESS DETAILS
// ==========================================

async function loadBusinessDetails(businessId) {

    const detailsContainer =
        document.getElementById("businessDetails");

    try {

        showMessage(
            detailsContainer,
            "Loading business details..."
        );

        const business =
            await apiRequest("/business/" + businessId);

        detailsContainer.replaceChildren();

        const fields = [

            ["Business Name", business.businessName],
            ["Category", business.category],
            ["Description", business.description],
            ["Phone", business.phone],
            ["Email", business.email],
            ["Address", business.address],
            ["City", business.city],
            ["Opening Time", business.openingTime],
            ["Closing Time", business.closingTime],
            ["Owner", business.ownerName]

        ];

        fields.forEach(([label, value]) => {

            const paragraph = document.createElement("p");

            paragraph.textContent =
                label + ": " + (value || "Not available");

            detailsContainer.appendChild(paragraph);

        });

        document.getElementById("business-details")
            .scrollIntoView({ behavior: "smooth" });

    } catch (error) {

        console.error(error);

        showMessage(detailsContainer, error.message);

    }

}


// ==========================================
// CUSTOMER - MY ORDERS
// ==========================================

const orderList =
    document.getElementById("orderList");


async function loadMyOrders() {

    if (!orderList) return;

    try {

        showMessage(orderList, "Loading your orders...");

        const orders =
            await apiRequest("/orders/my-purchases");

        renderMyOrders(orders);

    } catch (error) {

        console.error("My Orders Error:", error);

        showMessage(orderList, error.message);

    }

}


// ==========================================
// RENDER CUSTOMER ORDERS
// ==========================================

function renderMyOrders(orders) {

    if (!orderList) return;

    orderList.replaceChildren();

    if (!Array.isArray(orders) || orders.length === 0) {

        showMessage(
            orderList,
            "You have not placed any orders yet."
        );

        return;

    }

    orders.forEach(order => {

        const card = document.createElement("div");

        card.className = "order-card";

        const product =
            order.product || {};

        const productName =
            product.productName || "Product #" + (product.id ?? "N/A");

        const details = [

            ["Order ID", order.id],
            ["Order Number", order.orderNumber],
            ["Product", productName],
            ["Quantity", order.quantity],
            ["Unit Price", formatCurrency(order.unitPrice)],
            ["Total Amount", formatCurrency(order.totalAmount)],
            ["Order Date", formatOrderDate(order.createdAt)]

        ];

        details.forEach(([label, value]) => {

            const paragraph = document.createElement("p");

            paragraph.textContent =
                label + ": " + (value ?? "Not available");

            card.appendChild(paragraph);

        });


        // ORDER STATUS

        const status = document.createElement("p");

        status.className =
            "order-status " +
            String(order.status || "PENDING").toLowerCase();

        status.textContent =
            "Status: " + (order.status || "PENDING");

        card.appendChild(status);


        // TRACK ORDER BUTTON

        const trackButton = document.createElement("button");

        trackButton.type = "button";

        trackButton.textContent = "Track Order";

        trackButton.addEventListener("click", function () {

            trackOrder(order.id, card);

        });

        card.appendChild(trackButton);


        orderList.appendChild(card);

    });

}


// ==========================================
// TRACK CUSTOMER ORDER
// ==========================================

async function trackOrder(orderId, card) {

    const button = card.querySelector("button");

    try {

        button.disabled = true;

        button.textContent = "Tracking...";

        const order =
            await apiRequest("/orders/track/" + orderId);

        let trackingContainer =
            card.querySelector(".tracking-details");

        if (!trackingContainer) {

            trackingContainer =
                document.createElement("div");

            trackingContainer.className = "tracking-details";

            card.appendChild(trackingContainer);

        }

        trackingContainer.replaceChildren();

        const heading = document.createElement("h4");

        heading.textContent = "Order Tracking Details";

        trackingContainer.appendChild(heading);

        const trackingFields = [

            ["Order Number", order.orderNumber],
            ["Current Status", order.status],
            ["Product", order.product?.productName ||
                "Product #" + (order.product?.id ?? "N/A")],
            ["Quantity", order.quantity],
            ["Total Amount", formatCurrency(order.totalAmount)],
            ["Delivery Address", order.deliveryAddress],
            ["Order Date", formatOrderDate(order.createdAt)]

        ];

        trackingFields.forEach(([label, value]) => {

            const paragraph = document.createElement("p");

            paragraph.textContent =
                label + ": " + (value ?? "Not available");

            trackingContainer.appendChild(paragraph);

        });

    } catch (error) {

        console.error("Track Order Error:", error);

        alert(error.message);

    } finally {

        button.disabled = false;

        button.textContent = "Track Order";

    }

}


// ==========================================
// CURRENCY FORMAT
// ==========================================

function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {

        style: "currency",

        currency: "INR"

    }).format(Number(amount || 0));

}


// ==========================================
// DATE FORMAT
// ==========================================

function formatOrderDate(date) {

    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
        return "Not available";
    }

    return parsedDate.toLocaleString("en-IN");

}


// ==========================================
// INITIALIZE CUSTOMER DASHBOARD
// ==========================================

async function initializeDashboard() {

    await Promise.all([

        loadAllBusinesses(),

        loadCategories(),

        loadMyOrders()

    ]);

    console.log(
        "ShopMate Customer Dashboard initialized."
    );

}


initializeDashboard();
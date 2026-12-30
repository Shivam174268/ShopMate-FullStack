// ==========================================
// SHOPMATE - DYNAMIC HOME PAGE
// ==========================================

const API_URL = "http://localhost:8081/api/business";


// ==========================================
// 1. CHECK LOGIN STATUS
// ==========================================

function isLoggedIn() {
    return localStorage.getItem("shopmateLoggedIn") === "true";
}


// ==========================================
// 2. ACCOUNT DASHBOARD ACCESS
// ==========================================

function setupDashboardLink() {

    const dashboardLink = document.querySelector(".view-all");

    if (!dashboardLink) return;

    if (isLoggedIn()) {
        dashboardLink.href = "dashboard.html";
        dashboardLink.textContent = "Account Dashboard →";
    } else {
        dashboardLink.href = "index.html";
        dashboardLink.textContent = "Login to Account →";
    }
}


// ==========================================
// 3. LOAD BUSINESSES
// ==========================================

async function loadBusinesses() {

    const businessGrid = document.querySelector(".business-grid");

    if (!businessGrid) return;

    try {

        businessGrid.innerHTML = "<p>Loading local businesses...</p>";

        const response = await fetch(`${API_URL}/all`);

        if (!response.ok) {
            throw new Error("Unable to load businesses");
        }

        const businesses = await response.json();

        displayBusinesses(businesses);

    } catch (error) {

        console.error(error);

        businessGrid.innerHTML =
            "<p>Unable to load businesses. Please try again later.</p>";

    }
}


// ==========================================
// 4. DISPLAY PUBLIC BUSINESS INFORMATION
// ==========================================

function displayBusinesses(businesses) {

    const businessGrid = document.querySelector(".business-grid");

    const demoNote = document.querySelector(".demo-note");

    businessGrid.innerHTML = "";

    if (demoNote) {
        demoNote.style.display = "none";
    }

    if (!businesses || businesses.length === 0) {

        businessGrid.innerHTML =
            "<p>No local businesses available.</p>";

        return;
    }

    businesses.forEach(business => {

        const card = document.createElement("article");

        card.className = "business-card reveal";

        const name = escapeHTML(business.businessName || "Local Business");

        const category = escapeHTML(business.category || "Other");

        const emoji = getBusinessEmoji(category);

        card.innerHTML = `

            <div class="business-image bakery-image">

                <span>${emoji}</span>

                <small>LOCAL BUSINESS</small>

            </div>

            <div class="business-details">

                <span class="business-category">
                    ${category}
                </span>

                <h3>${name}</h3>

                <p class="business-private-message">
                    Login to discover more about this business.
                </p>

                <div class="business-public-footer">

                    <span>🏪 Local Business</span>

                    <a href="index.html" class="business-login-link">
                        View Details →
                    </a>

                </div>

            </div>

        `;

        const detailsLink = card.querySelector(".business-login-link");

        if (isLoggedIn()) {
            detailsLink.href = "dashboard.html";
            detailsLink.textContent = "Go to Dashboard →";
        }

        businessGrid.appendChild(card);

    });

    observeElements();

}


// ==========================================
// 5. BUSINESS EMOJI
// ==========================================

function getBusinessEmoji(category) {

    const value = category.toLowerCase();

    if (value.includes("grocery") || value.includes("food")) {
        return "🛒";
    }

    if (value.includes("cloth") || value.includes("fashion")) {
        return "👕";
    }

    if (value.includes("home")) {
        return "🏠";
    }

    if (value.includes("service")) {
        return "🛠️";
    }

    if (value.includes("beauty")) {
        return "💄";
    }

    if (value.includes("electronics")) {
        return "💻";
    }

    return "🏪";
}


// ==========================================
// 6. LOAD CATEGORIES
// ==========================================

async function loadCategories() {

    const categoryGrid = document.querySelector(".category-grid");

    if (!categoryGrid) return;

    try {

        const response = await fetch(`${API_URL}/categories`);

        if (!response.ok) {
            throw new Error("Unable to load categories");
        }

        const categories = await response.json();

        displayCategories(categories);

    } catch (error) {

        console.error(error);

        categoryGrid.innerHTML =
            "<p>Unable to load categories.</p>";

    }
}


// ==========================================
// 7. DISPLAY CATEGORIES
// ==========================================

function displayCategories(categories) {

    const categoryGrid = document.querySelector(".category-grid");

    categoryGrid.innerHTML = "";

    categories.forEach(category => {

        const card = document.createElement("a");

        card.href = "#businesses";

        card.className = "category-card";

        card.innerHTML = `

            <span class="category-emoji">
                ${getBusinessEmoji(category)}
            </span>

            <h3>${escapeHTML(category)}</h3>

            <p>Explore local ${escapeHTML(category)} shops.</p>

            <span class="category-arrow">↗</span>

        `;

        card.addEventListener("click", function(event) {

            event.preventDefault();

            const input = document.querySelector(".home-search input");

            input.value = category;

            searchBusinesses(category);

            document.querySelector("#businesses")
                .scrollIntoView({ behavior: "smooth" });

        });

        categoryGrid.appendChild(card);

    });

}


// ==========================================
// 8. SEARCH BUSINESSES
// ==========================================

async function searchBusinesses(keyword) {

    const businessGrid = document.querySelector(".business-grid");

    try {

        businessGrid.innerHTML = "<p>Searching businesses...</p>";

        const response = await fetch(
            `${API_URL}/search?keyword=${encodeURIComponent(keyword)}`
        );

        if (!response.ok) {
            throw new Error("Search failed");
        }

        const businesses = await response.json();

        displayBusinesses(businesses);

    } catch (error) {

        console.error(error);

        businessGrid.innerHTML =
            "<p>Unable to search businesses.</p>";

    }

}


// ==========================================
// 9. SEARCH FORM
// ==========================================

function setupSearch() {

    const form = document.querySelector(".home-search");

    const input = document.querySelector(".home-search input");

    if (!form || !input) return;

    form.addEventListener("submit", function(event) {

        event.preventDefault();

        const keyword = input.value.trim();

        if (keyword === "") {

            loadBusinesses();

        } else {

            searchBusinesses(keyword);

        }

        document.querySelector("#businesses")
            .scrollIntoView({ behavior: "smooth" });

    });

}


// ==========================================
// 10. SAFE HTML
// ==========================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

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
// 11. FLOATING / SCROLL ANIMATION
// ==========================================

function observeElements() {

    const elements = document.querySelectorAll(".reveal");

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("active");

                observer.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.15
    });

    elements.forEach(element => observer.observe(element));

}


// ==========================================
// 12. INITIALIZE
// ==========================================

document.addEventListener("DOMContentLoaded", function() {

    console.log("ShopMate Dynamic Home Page Started");

    setupDashboardLink();

    setupSearch();

    loadBusinesses();

    loadCategories();

    observeElements();

});
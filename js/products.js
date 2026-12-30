
// ==========================================
// SHOPMATE - PRODUCTS MANAGEMENT
// Backend: Spring Boot
// Database: MySQL
// Authentication: JWT
// ==========================================

const API_BASE_URL = "http://localhost:8081/api";

const token = localStorage.getItem("shopmateToken");

let products = [];
let businessId = null;


// ==========================================
// HTML ELEMENTS
// ==========================================

const productForm = document.getElementById("productForm");

const productFormSection = document.getElementById("productFormSection");

const productTableBody = document.getElementById("productTableBody");

const showProductForm = document.getElementById("showProductForm");

const cancelEdit = document.getElementById("cancelEdit");

const clearForm = document.getElementById("clearForm");

const searchProduct = document.getElementById("searchProduct");

const filterCategory = document.getElementById("filterCategory");

const sortProducts = document.getElementById("sortProducts");

const emptyState = document.getElementById("emptyState");

const emptyAddButton = document.getElementById("emptyAddButton");


// ==========================================
// AUTHENTICATION CHECK
// ==========================================

if (!token) {

    alert("Please login first.");

    window.location.replace("login.html");

}


// ==========================================
// COMMON API REQUEST FUNCTION
// ==========================================

async function apiRequest(endpoint, options = {}) {

    const headers = {

        ...options.headers,

        "Authorization": `Bearer ${token}`

    };

    if (options.body) {

        headers["Content-Type"] = "application/json";

    }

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


    // AUTHENTICATION ERROR

    if (response.status === 401) {

        localStorage.removeItem("shopmateToken");

        localStorage.removeItem("userRole");

        localStorage.removeItem("userName");

        localStorage.removeItem("email");

        alert("Session expired. Please login again.");

        window.location.replace("login.html");

        throw new Error("Authentication failed.");

    }


    // AUTHORIZATION ERROR

    if (response.status === 403) {

        throw new Error("You are not authorized to perform this action.");

    }


    // OTHER API ERRORS

    if (!response.ok) {

        const message =

            typeof data === "string"

                ? data

                : data?.message || `Request failed: ${response.status}`;

        throw new Error(message);

    }

    return data;

}


// ==========================================
// PAGE INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    const currentYear = document.getElementById("currentYear");

    if (currentYear) {

        currentYear.textContent = new Date().getFullYear();

    }

    if (!token) return;


    // CHECK REQUIRED HTML ELEMENTS

    if (!productForm || !productTableBody) {

        console.error("Required product page elements are missing.");

        return;

    }

    bindEventListeners();

    await initializeProductsPage();

});


// ==========================================
// BIND EVENT LISTENERS
// ==========================================

function bindEventListeners() {

    productForm.addEventListener("submit", saveProduct);

    productTableBody.addEventListener("click", handleProductActions);


    if (showProductForm) {

        showProductForm.addEventListener("click", openProductForm);

    }

    if (emptyAddButton) {

        emptyAddButton.addEventListener("click", openProductForm);

    }

    if (cancelEdit) {

        cancelEdit.addEventListener("click", resetForm);

    }

    if (clearForm) {

        clearForm.addEventListener("click", resetForm);

    }

    if (searchProduct) {

        searchProduct.addEventListener("input", displayProducts);

    }

    if (filterCategory) {

        filterCategory.addEventListener("change", displayProducts);

    }

    if (sortProducts) {

        sortProducts.addEventListener("change", displayProducts);

    }

}


// ==========================================
// INITIALIZE PRODUCTS PAGE
// ==========================================

async function initializeProductsPage() {

    try {

        console.log("Initializing ShopMate Products...");

        await loadBusiness();

        await loadProducts();

        console.log("Products page initialized successfully.");

    }

    catch (error) {

        console.error("Initialization Error:", error);

        showMessage(error.message, "error");

    }

}


// ==========================================
// LOAD BUSINESS DETAILS
// ==========================================

async function loadBusiness() {

    try {

        const data = await apiRequest("/business/my-business");

        if (!Array.isArray(data) || data.length === 0) {

            throw new Error("No business found for this account.");

        }

        const business = data[0];


        // BusinessResponse.java uses id

        businessId = business.id;


        if (!businessId) {

            console.error("Business Response:", business);

            throw new Error("Business ID not found.");

        }


        console.log("Business Loaded Successfully");

        console.log("Business Name:", business.businessName);

        console.log("Business ID:", businessId);

        console.log("Business Owner:", business.ownerName);


        // DISPLAY BUSINESS NAME IF ELEMENT EXISTS

        const businessNameElement = document.getElementById("businessName");

        if (businessNameElement) {

            businessNameElement.textContent = business.businessName;

        }

    }

    catch (error) {

        console.error("Business Loading Error:", error);

        throw error;

    }

}


// ==========================================
// LOAD PRODUCTS FROM DATABASE
// ==========================================

async function loadProducts() {

    try {

        const data = await apiRequest("/products/my-products");


        // NORMALIZE RESPONSE

        if (Array.isArray(data)) {

            products = data;

        }

        else if (Array.isArray(data?.products)) {

            products = data.products;

        }

        else if (Array.isArray(data?.data)) {

            products = data.data;

        }

        else {

            products = [];

        }


        updateCategoryFilter();

        updateSummary();

        displayProducts();


        console.log("Products Loaded:", products.length);

    }

    catch (error) {

        console.error("Products Loading Error:", error);

        throw error;

    }

}


// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function displayProducts() {

    if (!productTableBody) return;


    const searchText = searchProduct

        ? searchProduct.value.trim().toLowerCase()

        : "";


    const selectedCategory = filterCategory

        ? filterCategory.value

        : "";


    let filteredProducts = [...products];


    // SEARCH

    filteredProducts = filteredProducts.filter(product => {

        const name = String(product.productName || "").toLowerCase();

        const category = String(product.category || "").toLowerCase();

        return (

            name.includes(searchText) ||

            category.includes(searchText)

        );

    });


    // CATEGORY FILTER

    if (selectedCategory) {

        filteredProducts = filteredProducts.filter(

            product => product.category === selectedCategory

        );

    }


    // SORTING

    const sortValue = sortProducts ? sortProducts.value : "";


    if (sortValue === "newest") {

        filteredProducts.sort(

            (a, b) => Number(b.id) - Number(a.id)

        );

    }


    if (sortValue === "name") {

        filteredProducts.sort((a, b) =>

            String(a.productName || "").localeCompare(

                String(b.productName || "")

            )

        );

    }


    if (sortValue === "price-low") {

        filteredProducts.sort(

            (a, b) => Number(a.price) - Number(b.price)

        );

    }


    if (sortValue === "price-high") {

        filteredProducts.sort(

            (a, b) => Number(b.price) - Number(a.price)

        );

    }


    if (sortValue === "stock") {

        filteredProducts.sort(

            (a, b) => Number(a.stockQuantity) - Number(b.stockQuantity)

        );

    }


    // CLEAR TABLE

    productTableBody.innerHTML = "";


    // EMPTY STATE

    if (filteredProducts.length === 0) {

        if (emptyState) {

            emptyState.hidden = false;

        }

    }

    else {

        if (emptyState) {

            emptyState.hidden = true;

        }


        // CREATE PRODUCT ROWS

        filteredProducts.forEach(product => {

            const row = document.createElement("tr");


            const stockQuantity = Number(product.stockQuantity) || 0;


            const stockStatus = stockQuantity <= 10

                ? "Low Stock"

                : "In Stock";


            row.innerHTML = `

                <td>${escapeHTML(product.productName)}</td>

                <td>${escapeHTML(product.category)}</td>

                <td>₹${Number(product.price).toFixed(2)}</td>

                <td>${stockQuantity}</td>

                <td>

                    <span class="stock-status">

                        ${stockStatus}

                    </span>

                </td>

                <td>

                    <button

                        class="edit-btn"

                        data-action="edit"

                        data-id="${Number(product.id)}">

                        Edit

                    </button>


                    <button

                        class="delete-btn"

                        data-action="delete"

                        data-id="${Number(product.id)}">

                        Delete

                    </button>

                </td>

            `;


            productTableBody.appendChild(row);

        });

    }


    // CATALOGUE COUNT

    const catalogueCount = document.getElementById("catalogueCount");

    if (catalogueCount) {

        catalogueCount.textContent =

            `${filteredProducts.length} Products`;

    }


    // CATALOGUE FOOTER

    const catalogueFooterText = document.getElementById("catalogueFooterText");

    if (catalogueFooterText) {

        catalogueFooterText.textContent =

            `Showing ${filteredProducts.length} of ${products.length} products`;

    }

}


// ==========================================
// UPDATE SUMMARY CARDS
// ==========================================

function updateSummary() {

    const total = products.length;


    const inStock = products.filter(

        product => Number(product.stockQuantity) > 10

    ).length;


    const lowStock = products.filter(

        product => Number(product.stockQuantity) <= 10

    ).length;


    const categories = new Set(

        products.map(product => product.category)

    ).size;


    const totalProducts = document.getElementById("totalProducts");

    const inStockProducts = document.getElementById("inStockProducts");

    const lowStockProducts = document.getElementById("lowStockProducts");

    const totalCategories = document.getElementById("totalCategories");


    if (totalProducts) {

        totalProducts.textContent = total;

    }

    if (inStockProducts) {

        inStockProducts.textContent = inStock;

    }

    if (lowStockProducts) {

        lowStockProducts.textContent = lowStock;

    }

    if (totalCategories) {

        totalCategories.textContent = categories;

    }

}


// ==========================================
// UPDATE CATEGORY FILTER
// ==========================================

function updateCategoryFilter() {

    if (!filterCategory) return;


    const currentValue = filterCategory.value;


    const categories = [

        ...new Set(

            products

                .map(product => product.category)

                .filter(Boolean)

        )

    ];


    filterCategory.innerHTML = `

        <option value="">All Categories</option>

    `;


    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;

        option.textContent = category;

        filterCategory.appendChild(option);

    });


    if (categories.includes(currentValue)) {

        filterCategory.value = currentValue;

    }

}


// ==========================================
// ADD OR UPDATE PRODUCT
// ==========================================

async function saveProduct(event) {

    event.preventDefault();


    const productId = document.getElementById("editProductId").value;


    const productData = {

        productName: document.getElementById("productName").value.trim(),

        category: document.getElementById("productCategory").value.trim(),

        price: Number(document.getElementById("productPrice").value),

        stockQuantity: Number(document.getElementById("productStock").value),

        description: document.getElementById("productDescription").value.trim()

    };


    // VALIDATION

    if (

        !productData.productName ||

        !productData.category ||

        !Number.isFinite(productData.price) ||

        productData.price <= 0 ||

        !Number.isInteger(productData.stockQuantity) ||

        productData.stockQuantity < 0

    ) {

        showMessage("Please enter valid product details.", "error");

        return;

    }


    try {

        let endpoint;

        let method;


        // UPDATE PRODUCT

        if (productId) {

            endpoint = `/products/update/${productId}`;

            method = "PUT";

        }


        // ADD PRODUCT

        else {

            if (!businessId) {

                throw new Error("Business information is not available.");

            }

            endpoint = `/products/add?businessId=${businessId}`;

            method = "POST";

        }


        await apiRequest(

            endpoint,

            {

                method: method,

                body: JSON.stringify(productData)

            }

        );


        // RESET FORM

        resetForm();


        showMessage(

            productId

                ? "Product updated successfully!"

                : "Product added successfully!",

            "success"

        );


        // RELOAD PRODUCTS

        await loadProducts();


    }

    catch (error) {

        console.error("Product Save Error:", error);

        showMessage(error.message, "error");

    }

}


// ==========================================
// EDIT AND DELETE PRODUCT
// ==========================================

async function handleProductActions(event) {

    const button = event.target.closest("button[data-action]");


    if (!button) return;


    const productId = Number(button.dataset.id);

    const action = button.dataset.action;


    const product = products.find(

        item => Number(item.id) === productId

    );


    if (!product) return;


    // ======================================
    // EDIT PRODUCT
    // ======================================

    if (action === "edit") {

        document.getElementById("editProductId").value = product.id;


        document.getElementById("productName").value =

            product.productName || "";


        document.getElementById("productCategory").value =

            product.category || "";


        document.getElementById("productPrice").value =

            product.price;


        document.getElementById("productStock").value =

            product.stockQuantity;


        document.getElementById("productDescription").value =

            product.description || "";


        document.getElementById("formHeading").textContent =

            "Edit Product";


        document.getElementById("submitProduct").textContent =

            "Update Product";


        if (cancelEdit) {

            cancelEdit.hidden = false;

        }


        productFormSection.style.display = "block";


        productFormSection.scrollIntoView({

            behavior: "smooth"

        });

    }


    // ======================================
    // DELETE PRODUCT
    // ======================================

    if (action === "delete") {

        const confirmDelete = confirm(

            `Are you sure you want to delete ${product.productName}?`

        );


        if (!confirmDelete) return;


        try {

            await apiRequest(

                `/products/delete/${productId}`,

                {

                    method: "DELETE"

                }

            );


            alert("Product deleted successfully!");


            await loadProducts();


        }

        catch (error) {

            console.error("Delete Error:", error);

            alert(error.message);

        }

    }

}


// ==========================================
// SHOW ADD PRODUCT FORM
// ==========================================

function openProductForm() {

    resetForm();


    if (productFormSection) {

        productFormSection.style.display = "block";


        productFormSection.scrollIntoView({

            behavior: "smooth"

        });

    }

}


// ==========================================
// RESET FORM
// ==========================================

function resetForm() {

    if (!productForm) return;


    productForm.reset();


    document.getElementById("editProductId").value = "";


    document.getElementById("formHeading").textContent =

        "Add New Product";


    document.getElementById("submitProduct").textContent =

        "Add Product";


    if (cancelEdit) {

        cancelEdit.hidden = true;

    }


    const formMessage = document.getElementById("formMessage");


    if (formMessage) {

        formMessage.textContent = "";

        formMessage.className = "message";

    }

}


// ==========================================
// SHOW MESSAGE
// ==========================================

function showMessage(message, type) {

    const messageElement = document.getElementById("formMessage");


    if (!messageElement) {

        console.error(message);

        return;

    }


    messageElement.textContent = message;

    messageElement.className = `message ${type}`;

}


// ==========================================
// HTML INJECTION PROTECTION
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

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

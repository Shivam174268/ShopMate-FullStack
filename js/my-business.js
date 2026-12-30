// ==========================================
// SHOPMATE - BUSINESS MANAGEMENT
// JWT AUTHENTICATION ENABLED
// ==========================================

const API_URL = "http://localhost:8081/api/business";

const token = localStorage.getItem("shopmateToken");
const userRole = localStorage.getItem("shopmateRole");

const email = localStorage.getItem("shopmateEmail");
const userName = localStorage.getItem("shopmateName");

const businessForm = document.getElementById("businessForm");
const businessList = document.getElementById("businessList");

const saveBtn = document.getElementById("saveBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

let editingBusinessId = null;


// ==========================================
// AUTHENTICATION CHECK
// ==========================================

if (!token || userRole !== "BUSINESS_OWNER") {

    alert("Please login as Business Owner.");

    window.location.replace("login.html");

    throw new Error("Unauthorized access");
}


// ==========================================
// COMMON API HEADERS
// ==========================================

function getAuthHeaders(json = false) {

    const headers = {

        "Authorization": "Bearer " + token

    };

    if (json) {

        headers["Content-Type"] = "application/json";

    }

    return headers;

}


// ==========================================
// COMMON API RESPONSE HANDLER
// ==========================================

async function handleResponse(response) {

    if (response.status === 401) {

        alert("Session expired. Please login again.");

        localStorage.removeItem("shopmateToken");
        localStorage.removeItem("shopmateRole");
        localStorage.removeItem("shopmateEmail");
        localStorage.removeItem("shopmateName");

        window.location.replace("login.html");

        throw new Error("Unauthorized");

    }

    if (response.status === 403) {

        throw new Error(
            "Access denied. Business Owner permission required."
        );

    }

    if (!response.ok) {

        throw new Error(await response.text());

    }

    return response;

}


// ==========================================
// WELCOME USER
// ==========================================

if (userName) {

    document.getElementById("welcomeUser").textContent =
        "Welcome, " + userName;

}


// ==========================================
// LOGOUT
// ==========================================

document.getElementById("logoutBtn").addEventListener("click", function () {

    localStorage.removeItem("shopmateToken");
    localStorage.removeItem("shopmateRole");
    localStorage.removeItem("shopmateEmail");
    localStorage.removeItem("shopmateName");

    window.location.replace("login.html");

});


// ==========================================
// GET BUSINESS FORM DATA
// ==========================================

function getBusinessData() {

    return {

        businessName: document.getElementById("businessName").value.trim(),

        category: document.getElementById("category").value,

        description: document.getElementById("description").value.trim(),

        phone: document.getElementById("phone").value.trim(),

        email: document.getElementById("email").value.trim(),

        address: document.getElementById("address").value.trim(),

        city: document.getElementById("city").value.trim(),

        openingTime: document.getElementById("openingTime").value,

        closingTime: document.getElementById("closingTime").value

    };

}


// ==========================================
// RESET FORM
// ==========================================

function resetForm() {

    businessForm.reset();

    editingBusinessId = null;

    saveBtn.textContent = "Save Business Details";

    cancelEditBtn.style.display = "none";

    document.getElementById("formTitle").textContent =
        "Business Information";

}


// ==========================================
// LOAD MY BUSINESSES
// ==========================================

async function loadBusinesses() {

    try {

        const response = await fetch(
            `${API_URL}/my-business`,
            {
                method: "GET",

                headers: getAuthHeaders()
            }
        );

        await handleResponse(response);

        const businesses = await response.json();

        businessList.innerHTML = "";

        if (businesses.length === 0) {

            businessList.textContent =
                "No businesses registered yet.";

            return;

        }

        businesses.forEach(function (business) {

            const card = document.createElement("div");

            card.style.border = "1px solid #ddd";
            card.style.padding = "15px";
            card.style.marginBottom = "15px";
            card.style.borderRadius = "8px";

            const title = document.createElement("h3");

            title.textContent = business.businessName;

            const details = document.createElement("p");

            details.textContent =
                "Category: " + (business.category || "") +
                " | City: " + (business.city || "") +
                " | Phone: " + (business.phone || "");

            const address = document.createElement("p");

            address.textContent =
                "Address: " + (business.address || "");

            // EDIT BUTTON

            const editButton = document.createElement("button");

            editButton.type = "button";
            editButton.textContent = "Edit";
            editButton.style.marginRight = "10px";

            editButton.addEventListener("click", function () {

                editBusiness(business);

            });

            // DELETE BUTTON

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", function () {

                deleteBusiness(business.id);

            });

            card.appendChild(title);
            card.appendChild(details);
            card.appendChild(address);
            card.appendChild(editButton);
            card.appendChild(deleteButton);

            businessList.appendChild(card);

        });

    } catch (error) {

        console.error("Load Business Error:", error);

        businessList.textContent =
            "Unable to load businesses: " + error.message;

    }

}


// ==========================================
// ADD / UPDATE BUSINESS
// ==========================================

businessForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const businessData = getBusinessData();

    const opening = businessData.openingTime;
    const closing = businessData.closingTime;

    if (closing <= opening) {

        alert("Closing time must be later than opening time.");

        return;

    }

    try {

        let url;
        let method;

        if (editingBusinessId === null) {

            url = `${API_URL}/add`;

            method = "POST";

        } else {

            url = `${API_URL}/update/${editingBusinessId}`;

            method = "PUT";

        }

        const response = await fetch(url, {

            method: method,

            headers: getAuthHeaders(true),

            body: JSON.stringify(businessData)

        });

        await handleResponse(response);

        alert(
            editingBusinessId === null
                ? "Business added successfully!"
                : "Business updated successfully!"
        );

        resetForm();

        await loadBusinesses();

    } catch (error) {

        console.error("Save Business Error:", error);

        alert("Error: " + error.message);

    }

});


// ==========================================
// EDIT BUSINESS
// ==========================================

function editBusiness(business) {

    editingBusinessId = business.id;

    document.getElementById("businessName").value =
        business.businessName || "";

    document.getElementById("category").value =
        business.category || "";

    document.getElementById("description").value =
        business.description || "";

    document.getElementById("phone").value =
        business.phone || "";

    document.getElementById("email").value =
        business.email || "";

    document.getElementById("address").value =
        business.address || "";

    document.getElementById("city").value =
        business.city || "";

    document.getElementById("openingTime").value =
        (business.openingTime || "").substring(0, 5);

    document.getElementById("closingTime").value =
        (business.closingTime || "").substring(0, 5);

    saveBtn.textContent = "Update Business";

    cancelEditBtn.style.display = "inline-block";

    document.getElementById("formTitle").textContent =
        "Update Business Information";

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

}


// ==========================================
// CANCEL EDIT
// ==========================================

cancelEditBtn.addEventListener("click", function () {

    resetForm();

});


// ==========================================
// DELETE BUSINESS
// ==========================================

async function deleteBusiness(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this business?"
    );

    if (!confirmDelete) {

        return;

    }

    try {

        const response = await fetch(
            `${API_URL}/delete/${id}`,
            {

                method: "DELETE",

                headers: getAuthHeaders()

            }
        );

        await handleResponse(response);

        alert("Business deleted successfully!");

        if (editingBusinessId === id) {

            resetForm();

        }

        await loadBusinesses();

    } catch (error) {

        console.error("Delete Error:", error);

        alert("Delete failed: " + error.message);

    }

}


// ==========================================
// INITIAL LOAD
// ==========================================

loadBusinesses();
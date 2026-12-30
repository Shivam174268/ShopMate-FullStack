// ==========================================
// SHOPMATE - USER REGISTRATION
// CUSTOMER + BUSINESS OWNER
// Java Spring Boot + MySQL
// ==========================================

const API_BASE_URL = "http://localhost:8081/api";

const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    // Get form values
    const name = document.getElementById("fullName").value.trim();

    const email = document.getElementById("email").value.trim();

    const phone = document.getElementById("mobile").value.trim();

    const password = document.getElementById("password").value;

    const confirmPassword = document.getElementById("confirmPassword").value;

    const role = document.getElementById("role").value;

    // Validate name
    if (!name) {
        alert("Please enter your full name.");
        return;
    }

    // Validate email
    if (!email) {
        alert("Please enter your email.");
        return;
    }

    // Validate phone
    if (phone && !/^\d{10}$/.test(phone)) {
        alert("Enter a valid 10-digit mobile number.");
        return;
    }

    // Validate role
    if (role !== "CUSTOMER" && role !== "BUSINESS_OWNER") {
        alert("Please select an account type.");
        return;
    }

    // Validate password
    if (password.length < 8) {
        alert("Password must contain at least 8 characters.");
        return;
    }

    if (password !== confirmPassword) {
        alert("Passwords do not match.");
        return;
    }

    const registerButton =
        registerForm.querySelector("button[type='submit']");

    registerButton.disabled = true;
    registerButton.textContent = "Creating Account...";

    // Registration request
    const userData = {

        name: name,
        email: email,
        phone: phone,
        password: password,
        role: role

    };

    try {

        const response = await fetch(
            `${API_BASE_URL}/auth/register`,
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(userData)

            }
        );

        const result = await response.text();

        if (!response.ok) {
            throw new Error(result || "Registration failed.");
        }

        alert("Registration Successful! Please Login.");

        registerForm.reset();

        window.location.href = "index.html";

    }

    catch (error) {

        console.error("Registration Error:", error);

        alert(error.message || "Unable to connect to server.");

    }

    finally {

        registerButton.disabled = false;
        registerButton.textContent = "Create Account";

    }

});

console.log("ShopMate Registration System Loaded.");
// ==========================================
// SHOPMATE - LOGIN SYSTEM
// Java Spring Boot + JWT Authentication
// ==========================================

const API_BASE_URL = "http://localhost:8081/api";

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        alert("Please enter email and password.");
        return;
    }

    const loginButton = loginForm.querySelector(
        "button[type='submit']"
    );

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";

    try {

        const response = await fetch(
            `${API_BASE_URL}/auth/login`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Invalid email or password."
            );
        }

        if (!result.token || !result.role) {
            throw new Error(
                "Invalid response received from server."
            );
        }

        if (
            result.role !== "CUSTOMER" &&
            result.role !== "BUSINESS_OWNER"
        ) {
            throw new Error("Invalid account role.");
        }

        // =====================================
        // STORE JWT TOKEN
        // =====================================

        localStorage.setItem("shopmateToken", result.token);

        // =====================================
        // STORE USER INFORMATION
        // =====================================

        const userName = result.name || "";
        const userEmail = result.email || email;

        // Existing keys
        localStorage.setItem("shopmateName", userName);
        localStorage.setItem("shopmateEmail", userEmail);
        localStorage.setItem("shopmateUserName", userName);
        localStorage.setItem("shopmateUserEmail", userEmail);

        // Compatibility keys for dashboard.js
        localStorage.setItem("userName", userName);
        localStorage.setItem("email", userEmail);

        // =====================================
        // STORE USER ROLE
        // =====================================

        localStorage.setItem("shopmateRole", result.role);
        localStorage.setItem("shopmateLoggedIn", "true");

        // Compatibility keys for dashboard.js
        localStorage.setItem("userRole", result.role);
        localStorage.setItem("loggedIn", "true");

        // =====================================
        // SUCCESS MESSAGE
        // =====================================

        alert("Login Successful!");

        // =====================================
        // ROLE-BASED REDIRECTION
        // =====================================

        if (result.role === "CUSTOMER") {

            window.location.href = "customer-dashboard.html";

        } else if (result.role === "BUSINESS_OWNER") {

            window.location.href = "dashboard.html";

        }

    } catch (error) {

        console.error("Login Error:", error);

        alert(
            error.message ||
            "Unable to connect to ShopMate server."
        );

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Login";

    }

});

console.log("ShopMate Login System Loaded.");
// ==========================================
// SHOPMATE - JWT AUTH GUARD
// ==========================================

(async function () {

    const token = localStorage.getItem("shopmateToken");

    const requiredRole = document.body.dataset.requiredRole;

    // =====================================
    // CHECK LOGIN
    // =====================================

    if (!token) {

        alert("Please login first.");

        window.location.replace("login.html");

        return;
    }

    // =====================================
    // CHECK REQUIRED ROLE
    // =====================================

    if (!requiredRole) {

        console.error("Required role is missing from HTML.");

        return;
    }

    // =====================================
    // VERIFY JWT WITH BACKEND
    // =====================================

    try {

        const response = await fetch(
            "http://localhost:8081/api/auth/verify",
            {
                method: "GET",

                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        // Invalid Token
        if (!response.ok) {

            throw new Error("Authentication failed");
        }

        const data = await response.json();

        // =====================================
        // VERIFY ACTUAL DATABASE ROLE
        // =====================================

        if (data.role !== requiredRole) {

            alert("You are not authorized to access this page.");

            window.location.replace("login.html");

            return;
        }

        console.log("JWT Authentication Successful!");

        console.log("User:", data.name);

        console.log("Role:", data.role);

    } catch (error) {

        console.error("Authentication Error:", error);

        alert("Session expired. Please login again.");

        localStorage.removeItem("shopmateToken");
        localStorage.removeItem("shopmateRole");
        localStorage.removeItem("shopmateName");
        localStorage.removeItem("shopmateEmail");

        window.location.replace("login.html");

    }

})();
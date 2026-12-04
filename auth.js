// =====================================
// STUDENTHUB ADMIN AUTHENTICATION - FINAL
// =====================================

// Backend URL - Live Vercel Backend
const API_BASE_URL = "https://student-management-backend-topaz.vercel.app";

// Default Admin Credentials
const DEFAULT_ADMIN = {
    username: "Aishu_12",
    password: "Aishu812!",
    name: "Administrator"
};

// =====================================
// INITIALIZE ADMIN ACCOUNT
// =====================================

function getAdmin() {
    try {
        const savedAdmin = localStorage.getItem("studentHubAdmin");

        if (savedAdmin) {
            const admin = JSON.parse(savedAdmin);

            // Correct old or invalid saved username
            if (
                !admin ||
                admin.username !== DEFAULT_ADMIN.username ||
                admin.password !== DEFAULT_ADMIN.password
            ) {
                localStorage.setItem(
                    "studentHubAdmin",
                    JSON.stringify(DEFAULT_ADMIN)
                );

                return DEFAULT_ADMIN;
            }

            return admin;
        }

        // Create default admin account
        localStorage.setItem(
            "studentHubAdmin",
            JSON.stringify(DEFAULT_ADMIN)
        );

        return DEFAULT_ADMIN;

    } catch (error) {
        console.error("Admin initialization error:", error);

        localStorage.setItem(
            "studentHubAdmin",
            JSON.stringify(DEFAULT_ADMIN)
        );

        return DEFAULT_ADMIN;
    }
}

// =====================================
// LOGIN FUNCTION
// =====================================

function login(username, password) {

    const admin = getAdmin();

    console.log("Entered username:", username);
    console.log("Saved username:", admin.username);

    if (
        username.trim() === admin.username &&
        password === admin.password
    ) {
        // Save login session
        sessionStorage.setItem("isAdminLoggedIn", "true");
        sessionStorage.setItem("adminName", admin.name);

        return true;
    }

    return false;
}

// =====================================
// LOGOUT FUNCTION
// =====================================

function logout() {

    sessionStorage.removeItem("isAdminLoggedIn");
    sessionStorage.removeItem("adminName");

    window.location.href = "login.html";
}

// =====================================
// CHECK LOGIN STATUS
// =====================================

function checkLogin() {

    const isLoggedIn = sessionStorage.getItem("isAdminLoggedIn");

    if (isLoggedIn !== "true") {
        window.location.href = "login.html";
        return false;
    }

    return true;
}

// =====================================
// LOGIN FORM EVENT
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    // Initialize admin account
    getAdmin();

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        loginForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const username = document.getElementById("username").value;
            const password = document.getElementById("password").value;

            const loginError = document.getElementById("loginError");

            if (login(username, password)) {

                loginError.textContent = "";

                window.location.href = "index.html";

            } else {

                loginError.textContent =
                    "Invalid username or password!";

            }

        });

    }

});
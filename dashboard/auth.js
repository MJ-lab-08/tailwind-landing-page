// ========================================
// DIGITALFUTURE ADMIN AUTHENTICATION
// FRONTEND LEARNING DEMO
// ========================================

(() => {

    // Storage keys

    const ADMIN_KEY = "digitalFutureAdmin";

    const SESSION_KEY = "digitalFutureSession";

    const THEME_KEY = "theme";


    // ========================================
    // PASSWORD HASHING
    // ========================================

    async function hashPassword(password) {

        const encoder = new TextEncoder();

        const data = encoder.encode(password);

        const hash = await crypto.subtle.digest(
            "SHA-256",
            data
        );

        return Array.from(new Uint8Array(hash))

            .map(byte =>
                byte.toString(16).padStart(2, "0")
            )

            .join("");

    }


    // ========================================
    // CREATE DEFAULT DEMO ADMIN
    // ========================================

    async function initializeAdmin() {

        const existingAdmin =
            localStorage.getItem(ADMIN_KEY);

        // Do not overwrite existing admin settings

        if (existingAdmin) {
            return;
        }

        const admin = {

            id: "admin-001",

            name: "Admin",

            email: "admin@digitalfuture.com",

            role: "Administrator",

            passwordHash: await hashPassword("Admin@123")

        };

        localStorage.setItem(
            ADMIN_KEY,
            JSON.stringify(admin)
        );

    }


    // ========================================
    // GET AND SAVE ADMIN
    // ========================================

    function getAdmin() {

        return JSON.parse(
            localStorage.getItem(ADMIN_KEY)
        );

    }


    function saveAdmin(admin) {

        localStorage.setItem(
            ADMIN_KEY,
            JSON.stringify(admin)
        );

    }


    // ========================================
    // CHECK LOGIN SESSION
    // ========================================

    function isLoggedIn() {

        try {

            const admin = getAdmin();

            const session = JSON.parse(
                sessionStorage.getItem(SESSION_KEY)
            );

            return Boolean(

                admin &&
                session &&
                session.userId === admin.id &&
                session.expiresAt > Date.now()

            );

        } catch (error) {

            return false;

        }

    }


    // ========================================
    // CREATE LOGIN SESSION
    // ========================================

    function createSession(admin) {

        const session = {

            userId: admin.id,

            loginTime: Date.now(),

            // Session expiry after 8 hours

            expiresAt:
                Date.now() + (8 * 60 * 60 * 1000)

        };

        sessionStorage.setItem(
            SESSION_KEY,
            JSON.stringify(session)
        );

    }


    // ========================================
    // LOGOUT
    // ========================================

    function logout() {

        sessionStorage.removeItem(SESSION_KEY);

        window.location.replace("login.html");

    }


    // ========================================
    // LOGIN PAGE
    // ========================================

    const loginForm =
        document.getElementById("loginForm");


    if (loginForm) {

        // Redirect already logged-in users

        if (isLoggedIn()) {

            window.location.replace("index.html");

            return;

        }


        // Select login elements

        const emailInput =
            document.getElementById("loginEmail");

        const passwordInput =
            document.getElementById("loginPassword");

        const loginError =
            document.getElementById("loginError");

        const showPassword =
            document.getElementById("showPassword");

        const themeToggle =
            document.getElementById("loginThemeToggle");

        const submitButton =
            loginForm.querySelector('[type="submit"]');


        // ========================================
        // LOGIN PAGE THEME
        // ========================================

        function applyLoginTheme(theme) {

            const isLight = theme === "light";

            document.body.classList.toggle(
                "light-mode",
                isLight
            );

            themeToggle.textContent =
                isLight ? "☾" : "☀";

            themeToggle.setAttribute(
                "aria-label",
                isLight
                    ? "Switch to dark mode"
                    : "Switch to light mode"
            );

        }


        applyLoginTheme(
            localStorage.getItem(THEME_KEY) || "dark"
        );


        themeToggle.addEventListener("click", () => {

            const isLight =
                document.body.classList.contains("light-mode");

            const newTheme = isLight ? "dark" : "light";

            localStorage.setItem(THEME_KEY, newTheme);

            applyLoginTheme(newTheme);

        });


        // ========================================
        // SHOW AND HIDE PASSWORD
        // ========================================

        showPassword.addEventListener("click", () => {

            const isHidden =
                passwordInput.type === "password";

            passwordInput.type =
                isHidden ? "text" : "password";

            showPassword.textContent =
                isHidden ? "Hide" : "Show";

            showPassword.setAttribute(
                "aria-label",
                isHidden ? "Hide password" : "Show password"
            );

        });


        // ========================================
        // LOGIN FORM SUBMISSION
        // ========================================

        loginForm.addEventListener("submit", async (event) => {

            event.preventDefault();

            loginError.textContent = "";

            submitButton.disabled = true;

            submitButton.textContent = "Signing in...";


            try {

                // Initialize admin on first login

                await initializeAdmin();

                const admin = getAdmin();

                const enteredEmail =
                    emailInput.value.trim().toLowerCase();

                const enteredPasswordHash =
                    await hashPassword(passwordInput.value);


                // Verify email and password

                if (

                    enteredEmail !== admin.email.toLowerCase() ||

                    enteredPasswordHash !== admin.passwordHash

                ) {

                    loginError.textContent =
                        "Invalid email or password.";

                    return;

                }


                // Create session and open dashboard

                createSession(admin);

                window.location.replace("index.html");


            } catch (error) {

                console.error("Login failed:", error);

                loginError.textContent =
                    "Unable to sign in. Please try again.";

            } finally {

                submitButton.disabled = false;

                submitButton.textContent = "Sign In →";

            }

        });


        // Stop here because this is the login page

        return;

    }


    // ========================================
    // DASHBOARD LOGIN GUARD
    // ========================================

    if (!isLoggedIn()) {

        document.body.style.display = "none";

        logout();

        return;

    }


    // Recheck session when returning through browser history

    window.addEventListener("pageshow", () => {

        if (!isLoggedIn()) {

            document.body.style.display = "none";

            logout();

        }

    });


    // Check for session expiry

    window.setInterval(() => {

        if (!isLoggedIn()) {

            logout();

        }

    }, 30000);


    // ========================================
    // DASHBOARD PROFILE ELEMENTS
    // ========================================

    const profileToggle =
        document.getElementById("profileToggle");

    const profileMenu =
        document.getElementById("profileMenu");

    const adminName =
        document.getElementById("adminName");

    const adminAvatar =
        document.getElementById("adminAvatar");

    const adminRole =
        document.getElementById("adminRole");

    const logoutButton =
        document.getElementById("logoutButton");

    const profileDialog =
        document.getElementById("profileDialog");

    const profileForm =
        document.getElementById("profileForm");

    const profileFields =
        document.getElementById("profileFields");

    const modalTitle =
        document.getElementById("modalTitle");

    const profileFeedback =
        document.getElementById("profileFeedback");

    const saveProfile =
        document.getElementById("saveProfile");

    const closeProfileModal =
        document.getElementById("closeProfileModal");

    const cancelProfile =
        document.getElementById("cancelProfile");


    let currentAction = "view";


    // ========================================
    // DISPLAY ADMIN INFORMATION
    // ========================================

    function renderAdminProfile() {

        const admin = getAdmin();

        adminName.textContent = admin.name;

        adminRole.textContent = admin.role;

        adminAvatar.textContent =
            admin.name.charAt(0).toUpperCase();

    }


    // ========================================
    // PROFILE DROPDOWN
    // ========================================

    function setProfileMenu(open) {

        profileMenu.hidden = !open;

        profileToggle.setAttribute(
            "aria-expanded",
            String(open)
        );

    }


    profileToggle.addEventListener("click", () => {

        setProfileMenu(profileMenu.hidden);

    });


    // Close dropdown when clicking outside

    document.addEventListener("click", (event) => {

        if (

            !profileToggle.contains(event.target) &&

            !profileMenu.contains(event.target)

        ) {

            setProfileMenu(false);

        }

    });


    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape") {

            setProfileMenu(false);

        }

    });


    // ========================================
    // CREATE DYNAMIC FORM FIELD
    // ========================================

    function createField(
        id,
        labelText,
        type,
        value = "",
        readOnly = false
    ) {

        const wrapper =
            document.createElement("div");

        wrapper.className = "profile-field";


        const label =
            document.createElement("label");

        label.htmlFor = id;

        label.textContent = labelText;


        const input =
            document.createElement("input");

        input.id = id;

        input.type = type;

        input.value = value;

        input.readOnly = readOnly;

        input.required = !readOnly;


        wrapper.appendChild(label);

        wrapper.appendChild(input);

        profileFields.appendChild(wrapper);

        return input;

    }


    // ========================================
    // DISPLAY PROFILE FEEDBACK
    // ========================================

    function showFeedback(message, success = false) {

        profileFeedback.textContent = message;

        profileFeedback.classList.toggle(
            "success",
            success
        );

    }


    // ========================================
    // OPEN PROFILE MODAL
    // ========================================

    function openProfileModal(action) {

        const admin = getAdmin();

        currentAction = action;

        profileFields.replaceChildren();

        showFeedback("");

        saveProfile.hidden = action === "view";

        saveProfile.disabled = false;


        // My Profile — read only

        if (action === "view") {

            modalTitle.textContent = "My Profile";

            createField(
                "profileName",
                "Full Name",
                "text",
                admin.name,
                true
            );

            createField(
                "profileEmail",
                "Email Address",
                "email",
                admin.email,
                true
            );

            createField(
                "profileRole",
                "Role",
                "text",
                admin.role,
                true
            );

        }


        // Account Settings — editable

        if (action === "settings") {

            modalTitle.textContent = "Account Settings";

            const nameInput = createField(
                "profileName",
                "Full Name",
                "text",
                admin.name
            );

            nameInput.maxLength = 60;

            createField(
                "profileEmail",
                "Email Address",
                "email",
                admin.email
            );

        }


        // Change Password

        if (action === "password") {

            modalTitle.textContent = "Change Password";

            createField(
                "currentPassword",
                "Current Password",
                "password"
            ).autocomplete = "current-password";

            createField(
                "newPassword",
                "New Password",
                "password"
            ).autocomplete = "new-password";

            createField(
                "confirmPassword",
                "Confirm New Password",
                "password"
            ).autocomplete = "new-password";

        }


        setProfileMenu(false);

        profileDialog.showModal();

    }


    // ========================================
    // PROFILE MENU ACTIONS
    // ========================================

    document.querySelectorAll("[data-profile-action]")

        .forEach(button => {

            button.addEventListener("click", () => {

                openProfileModal(
                    button.dataset.profileAction
                );

            });

        });


    // ========================================
    // CLOSE MODAL
    // ========================================

    closeProfileModal.addEventListener("click", () => {

        profileDialog.close();

    });


    cancelProfile.addEventListener("click", () => {

        profileDialog.close();

    });


    profileDialog.addEventListener("close", () => {

        // Remove form fields, including password values

        profileFields.replaceChildren();

        showFeedback("");

        profileToggle.focus();

    });


    // ========================================
    // UPDATE PROFILE AND PASSWORD
    // ========================================

    profileForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        if (!isLoggedIn()) {

            logout();

            return;

        }


        const admin = getAdmin();

        showFeedback("");


        // ========================================
        // UPDATE ACCOUNT SETTINGS
        // ========================================

        if (currentAction === "settings") {

            const name =
                document.getElementById("profileName")
                    .value.trim();

            const email =
                document.getElementById("profileEmail")
                    .value.trim().toLowerCase();


            if (name.length < 2) {

                showFeedback(
                    "Name must contain at least 2 characters."
                );

                return;

            }


            try {

                admin.name = name;

                admin.email = email;

                saveAdmin(admin);

                renderAdminProfile();

                showFeedback(
                    "Profile updated successfully.",
                    true
                );

            } catch (error) {

                showFeedback("Unable to update profile.");

                console.error(error);

            }

        }


        // ========================================
        // CHANGE PASSWORD
        // ========================================

        if (currentAction === "password") {

            const currentPassword =
                document.getElementById("currentPassword").value;

            const newPassword =
                document.getElementById("newPassword").value;

            const confirmPassword =
                document.getElementById("confirmPassword").value;


            if (newPassword.length < 8) {

                showFeedback(
                    "Password must contain at least 8 characters."
                );

                return;

            }


            if (newPassword !== confirmPassword) {

                showFeedback("Passwords do not match.");

                return;

            }


            if (newPassword === currentPassword) {

                showFeedback(
                    "New password must be different."
                );

                return;

            }


            saveProfile.disabled = true;

            try {

                const currentHash =
                    await hashPassword(currentPassword);


                if (currentHash !== admin.passwordHash) {

                    showFeedback(
                        "Current password is incorrect."
                    );

                    return;

                }


                admin.passwordHash =
                    await hashPassword(newPassword);

                saveAdmin(admin);


                // End current login session

                alert(
                    "Password changed successfully. Please sign in again."
                );

                logout();


            } catch (error) {

                console.error(error);

                showFeedback("Unable to change password.");

            } finally {

                saveProfile.disabled = false;

            }

        }

    });


    // ========================================
    // LOGOUT BUTTON
    // ========================================

    logoutButton.addEventListener("click", () => {

        logout();

    });


    // Initialize dashboard profile

    renderAdminProfile();

})();
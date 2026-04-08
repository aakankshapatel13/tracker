function setMessage(text, isError = false) {
    const msg = document.getElementById("settingsMessage");
    if (!msg) return;
    msg.textContent = text;
    msg.style.color = isError ? "#fecaca" : "#bbf7d0";
}

function initSettingsPage() {
    const token = localStorage.getItem("auth_token");
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    window.App.bindSidebarNav();
    window.App.markActivePage();
    window.App.bindLogoutButtons();

    const form = document.getElementById("passwordForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const newPassword = document.getElementById("newPassword").value.trim();
        const confirmPassword = document.getElementById("confirmPassword").value.trim();

        if (newPassword.length < 6) {
            setMessage("Password must be at least 6 characters", true);
            return;
        }

        if (newPassword !== confirmPassword) {
            setMessage("Passwords do not match", true);
            return;
        }

        try {
            console.log("Change password token:", token);
            const response = await fetch("http://localhost:5000/api/auth/change-password", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + token,
                },
                body: JSON.stringify({ newPassword }),
            });
            console.log("Change password response:", response);

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                window.App.logout();
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || "Failed to update password");
            }

            setMessage("Password updated successfully");
            form.reset();

            // Force re-login with new password.
            setTimeout(() => {
                window.App.logout();
            }, 1000);
        } catch (error) {
            setMessage(error.message || "Something went wrong", true);
        }
    });
}

initSettingsPage();


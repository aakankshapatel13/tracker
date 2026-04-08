function decodeEmailFromToken(token) {
    try {
        const payload = token.split(".")[1];
        if (!payload) return "";
        const data = JSON.parse(atob(payload));
        return data.email || "";
    } catch (err) {
        return "";
    }
}

function initProfilePage() {
    const token = window.App.ensureAuth();
    if (!token) return;

    window.App.bindSidebarNav();
    window.App.markActivePage();
    window.App.bindLogoutButtons();

    const storedEmail = localStorage.getItem("userEmail");
    const tokenEmail = decodeEmailFromToken(token);
    const email = storedEmail || tokenEmail || "user@example.com";

    const emailEl = document.getElementById("profileEmail");
    if (emailEl) emailEl.textContent = email;
}

initProfilePage();


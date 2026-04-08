const TOKEN_KEY = "auth_token";

/** Keep in sync with dashboard.js (AM/PM routine + checkbox progress + streak). */
const ROUTINE_STREAK_STORAGE_KEYS = [
  "amRoutine",
  "pmRoutine",
  "routineCheckboxProgress",
  "streakCount",
  "lastCompletedDate",
];

function clearRoutineAndStreakStorage() {
  ROUTINE_STREAK_STORAGE_KEYS.forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      /* storage may be unavailable in some contexts */
    }
  });
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function redirectToLogin() {
  window.location.href = "login.html";
}

function ensureAuth() {
  const token = getToken();
  if (!token) {
    redirectToLogin();
    return null;
  }
  return token;
}

function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem("userEmail");
  clearRoutineAndStreakStorage();
  redirectToLogin();
}

function bindSidebarNav() {
  const items = document.querySelectorAll(".sidebar-nav .nav-item[data-page]");
  items.forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const page = item.getAttribute("data-page");
      if (page) {
        window.location.href = page;
      }
    });
  });
}

function markActivePage() {
  const currentPage = window.location.pathname.split("/").pop() || "dashboard.html";
  const items = document.querySelectorAll(".sidebar-nav .nav-item[data-page]");
  items.forEach((item) => {
    item.classList.toggle("active", item.getAttribute("data-page") === currentPage);
  });
}

function bindLogoutButtons() {
  const logoutBtn = document.getElementById("logoutBtn");
  const logoutBtnAction = document.getElementById("logoutBtnAction");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);
  if (logoutBtnAction) logoutBtnAction.addEventListener("click", logout);
}

window.App = {
  TOKEN_KEY,
  getToken,
  ensureAuth,
  logout,
  clearRoutineAndStreakStorage,
  bindSidebarNav,
  markActivePage,
  bindLogoutButtons,
};


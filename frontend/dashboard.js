const API_BASE_URL = "http://localhost:5000/api";

const STREAK_KEY_COUNT = "streakCount";
const STREAK_KEY_LAST = "lastCompletedDate";
const ROUTINE_PROGRESS_KEY = "routineCheckboxProgress";

function loadRoutineArraysFromStorage() {
    try {
        return {
            am: JSON.parse(localStorage.getItem("amRoutine") || "[]"),
            pm: JSON.parse(localStorage.getItem("pmRoutine") || "[]"),
        };
    } catch {
        return { am: [], pm: [] };
    }
}

let routine = loadRoutineArraysFromStorage();

function loadCheckboxProgress() {
    try {
        const raw = localStorage.getItem(ROUTINE_PROGRESS_KEY);
        if (!raw) return { am: {}, pm: {} };
        const p = JSON.parse(raw);
        return {
            am: typeof p.am === "object" && p.am !== null ? p.am : {},
            pm: typeof p.pm === "object" && p.pm !== null ? p.pm : {},
        };
    } catch {
        return { am: {}, pm: {} };
    }
}

function saveCheckboxProgress(prog) {
    localStorage.setItem(ROUTINE_PROGRESS_KEY, JSON.stringify({ am: prog.am, pm: prog.pm }));
}

function pruneProgressToRoutine() {
    const prog = loadCheckboxProgress();
    const next = { am: {}, pm: {} };
    routine.am.forEach((item) => {
        if (Object.prototype.hasOwnProperty.call(prog.am, item)) next.am[item] = prog.am[item];
    });
    routine.pm.forEach((item) => {
        if (Object.prototype.hasOwnProperty.call(prog.pm, item)) next.pm[item] = prog.pm[item];
    });
    saveCheckboxProgress(next);
    return next;
}

function addToRoutine(type) {
    if (type !== "am" && type !== "pm") return;
    const select = document.getElementById(type + "Select");
    if (!select) return;
    const value = select.value;
    if (!value) return;
    routine[type] = routine[type] || [];
    if (routine[type].includes(value)) return;
    routine[type].push(value);
    localStorage.setItem(type + "Routine", JSON.stringify(routine[type]));
    renderRoutine();
}

function renderRoutine() {
    const amList = document.getElementById("amList");
    const pmList = document.getElementById("pmList");
    if (!amList || !pmList) return;

    const prog = pruneProgressToRoutine();

    amList.innerHTML = "";
    pmList.innerHTML = "";

    routine.am.forEach((item) => {
        const li = document.createElement("li");
        li.className = "routine-item";
        const row = document.createElement("div");
        row.className = "routine-item-row";
        const label = document.createElement("label");
        label.className = "routine-label";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.className = "routine-checkbox am-checkbox";
        cb.setAttribute("data-routine", "am");
        cb.setAttribute("data-step", item);
        cb.checked = Boolean(prog.am[item]);
        const span = document.createElement("span");
        span.className = "routine-text";
        span.textContent = item;
        label.appendChild(cb);
        label.appendChild(span);
        row.appendChild(label);
        li.appendChild(row);
        amList.appendChild(li);
    });

    routine.pm.forEach((item) => {
        const li = document.createElement("li");
        li.className = "routine-item";
        const row = document.createElement("div");
        row.className = "routine-item-row";
        const label = document.createElement("label");
        label.className = "routine-label";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.className = "routine-checkbox pm-checkbox";
        cb.setAttribute("data-routine", "pm");
        cb.setAttribute("data-step", item);
        cb.checked = Boolean(prog.pm[item]);
        const span = document.createElement("span");
        span.className = "routine-text";
        span.textContent = item;
        label.appendChild(cb);
        label.appendChild(span);
        row.appendChild(label);
        li.appendChild(row);
        pmList.appendChild(li);
    });

    const amEmpty = document.getElementById("amEmpty");
    const pmEmpty = document.getElementById("pmEmpty");
    if (amEmpty) amEmpty.hidden = routine.am.length > 0;
    if (pmEmpty) pmEmpty.hidden = routine.pm.length > 0;

    updateRoutineProgress();
    checkStreakCompletion();
}

function renderStreakFromState() {
    const streakEl = document.getElementById("streakCount");
    const suffixEl = document.getElementById("streakSuffix");
    const n = parseInt(localStorage.getItem(STREAK_KEY_COUNT) || "0", 10);
    const safe = Number.isNaN(n) ? 0 : n;
    if (streakEl) streakEl.textContent = String(safe);
    if (suffixEl) suffixEl.textContent = safe === 1 ? "Day Streak" : "Days Streak";
}

/** Streak counts when today's routine progress is 100% (every listed step checked; at least one step). */
function checkStreakCompletion() {
    const boxes = document.querySelectorAll(".routine-checkbox[data-routine][data-step]");
    const total = boxes.length;
    if (total === 0) return;
    let checked = 0;
    boxes.forEach((el) => {
        if (el.checked) checked += 1;
    });
    if (checked === total) {
        updateStreak();
    }
}

function updateStreak() {
    const today = new Date().toDateString();
    let streak = parseInt(localStorage.getItem(STREAK_KEY_COUNT) || "0", 10);
    if (Number.isNaN(streak)) streak = 0;
    const lastDate = localStorage.getItem(STREAK_KEY_LAST);

    if (lastDate === today) {
        // Already counted for today (only one bump per day). Repair bad storage: date is today but count is 0.
        if (streak < 1) {
            streak = 1;
            localStorage.setItem(STREAK_KEY_COUNT, String(streak));
        }
        renderStreakFromState();
        return;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (lastDate === yesterday.toDateString()) {
        streak += 1;
    } else {
        streak = 1;
    }

    localStorage.setItem(STREAK_KEY_COUNT, String(streak));
    localStorage.setItem(STREAK_KEY_LAST, today);
    renderStreakFromState();
}

function updateRoutineProgress() {
    const boxes = document.querySelectorAll(".routine-checkbox[data-routine][data-step]");
    const total = boxes.length;
    let checked = 0;
    boxes.forEach((el) => {
        if (el.checked) checked += 1;
    });
    const pct = total === 0 ? 0 : Math.round((checked / total) * 100);

    const textEl = document.getElementById("routineProgressText");
    const fillEl = document.getElementById("routineProgressFill");
    const trackEl = document.getElementById("routineProgressTrack");

    if (textEl) {
        textEl.textContent = `Today's Progress: ${pct}%`;
    }
    if (fillEl) {
        fillEl.style.width = `${pct}%`;
    }
    if (trackEl) {
        trackEl.setAttribute("aria-valuenow", String(pct));
    }
}

let routineGridDelegated = false;

function bindRoutineGridDelegation() {
    const grid = document.querySelector(".routine-grid");
    if (!grid || routineGridDelegated) return;
    routineGridDelegated = true;

    grid.addEventListener("change", (e) => {
        const t = e.target;
        if (!t.classList.contains("routine-checkbox")) return;
        const period = t.getAttribute("data-routine");
        const step = t.getAttribute("data-step");
        if (!period || step == null) return;
        const prog = loadCheckboxProgress();
        if (!prog[period]) prog[period] = {};
        prog[period][step] = t.checked;
        saveCheckboxProgress(prog);
        updateRoutineProgress();
        checkStreakCompletion();
    });
}

function initDailyRoutine() {
    bindRoutineGridDelegation();
    routine = loadRoutineArraysFromStorage();
    renderRoutine();
}

window.addToRoutine = addToRoutine;

function addPaoMonths(openedDate, paoMonths) {
    const d = new Date(openedDate);
    const n = Number(paoMonths);
    if (Number.isNaN(d.getTime()) || Number.isNaN(n)) return null;
    const copy = new Date(d.getTime());
    copy.setMonth(copy.getMonth() + n);
    return copy;
}

function getDaysUntilExpiry(openedDate, paoMonths) {
    const expiry = addPaoMonths(openedDate, paoMonths);
    if (!expiry) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(expiry.getTime());
    exp.setHours(0, 0, 0, 0);
    return Math.round((exp - today) / (1000 * 60 * 60 * 24));
}

/**
 * daysLeft from expiryDate (openedDate + pao months), vs today at local midnight.
 */
function formatExpiryAlert(productName, daysLeft) {
    const name = productName || "Product";
    if (daysLeft < 0) {
        return `❌ ${name} already expired`;
    }
    if (daysLeft === 0) {
        return `⚠️ ${name} expires today`;
    }
    if (daysLeft === 1) {
        return `⚠️ ${name} expires in 1 day`;
    }
    return `⚠️ ${name} expires in ${daysLeft} days`;
}

async function loadDashboardData() {
    const token = window.App.ensureAuth();
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE_URL}/dashboard`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        });

        if (response.status === 401) {
            window.App.logout();
            return;
        }

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.message || "Failed to load dashboard data");
        }

        const userEmail =
            localStorage.getItem("userEmail") || (data.user && data.user.email) || "user@example.com";
        const welcomeText = document.getElementById("welcomeText");
        if (welcomeText) {
            welcomeText.textContent = `Welcome back — ${userEmail}. Ready for healthier skin, one product at a time.`;
        }
    } catch (error) {
        console.error("Error loading dashboard:", error);

        const welcomeText = document.getElementById("welcomeText");
        if (welcomeText) {
            welcomeText.textContent = error.message || "Unable to load dashboard";
        }
    }
}

async function loadExpiryAlerts() {
    const listEl = document.getElementById("expiryAlertsList");
    if (!listEl) return;

    const token = localStorage.getItem("auth_token");
    if (!token) {
        listEl.innerHTML = "";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/products`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        });

        if (response.status === 401) {
            window.App.logout();
            return;
        }

        const products = await response.json().catch(() => []);

        if (!Array.isArray(products)) {
            throw new Error("Invalid products response");
        }

        const alerts = products
            .map((p) => ({
                product: p,
                daysLeft: getDaysUntilExpiry(p.openedDate, p.pao),
            }))
            .filter((x) => x.daysLeft !== null && x.daysLeft <= 30)
            .sort((a, b) => a.daysLeft - b.daysLeft);

        listEl.innerHTML = "";

        if (alerts.length === 0) {
            const empty = document.createElement("p");
            empty.className = "expiry-alerts-empty";
            empty.textContent =
                "Nothing to flag — every product has more than 30 days left (or add items on My Shelf).";
            listEl.appendChild(empty);
            return;
        }

        alerts.forEach(({ product, daysLeft }) => {
            const row = document.createElement("div");
            row.className = "expiry-alert-item";
            if (daysLeft < 0) {
                row.classList.add("expiry-alert-item--expired");
            } else if (daysLeft === 0) {
                row.classList.add("expiry-alert-item--today");
            }
            const name = product.name || "Product";
            const span = document.createElement("span");
            span.className = "expiry-alert-text";
            span.textContent = formatExpiryAlert(name, daysLeft);
            row.appendChild(span);
            listEl.appendChild(row);
        });
    } catch (error) {
        console.error("Error loading expiry alerts:", error);
        listEl.innerHTML = "";
        const err = document.createElement("p");
        err.className = "expiry-alerts-empty";
        err.textContent = "Could not load expiry alerts. Try again later.";
        listEl.appendChild(err);
    }
}

async function loadProductSummary() {
    const totalEl = document.getElementById("totalProducts");
    const expiringEl = document.getElementById("expiringProducts");
    if (!totalEl || !expiringEl) return;

    const token = localStorage.getItem("auth_token");
    if (!token) {
        totalEl.textContent = "You have 0 products";
        expiringEl.textContent = "0 expiring soon";
        return;
    }

    try {
        const res = await fetch(`${API_BASE_URL}/products`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (res.status === 401) {
            window.App.logout();
            return;
        }

        const products = await res.json().catch(() => []);

        if (!Array.isArray(products)) {
            totalEl.textContent = "You have 0 products";
            expiringEl.textContent = "0 expiring soon";
            return;
        }

        const total = products.length;
        let expiringSoon = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        products.forEach((product) => {
            const opened = new Date(product.openedDate);
            const pao = Number(product.pao);
            if (Number.isNaN(opened.getTime()) || Number.isNaN(pao)) return;

            const expiry = new Date(opened.getTime());
            expiry.setMonth(expiry.getMonth() + pao);
            expiry.setHours(0, 0, 0, 0);

            const diff = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

            if (diff >= 0 && diff <= 30) {
                expiringSoon += 1;
            }
        });

        totalEl.textContent = `You have ${total} ${total === 1 ? "product" : "products"}`;
        expiringEl.textContent = `${expiringSoon} expiring soon`;
    } catch (err) {
        console.error("loadProductSummary:", err);
        totalEl.textContent = "You have 0 products";
        expiringEl.textContent = "0 expiring soon";
    }
}

let expiryFullCalendar = null;

function expiryToLocalDateKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

async function loadCalendar() {
    const calendarEl = document.getElementById("calendar");
    if (!calendarEl) return;

    if (typeof FullCalendar === "undefined") {
        console.error("FullCalendar failed to load");
        calendarEl.innerHTML = "<p>Calendar could not load. Check your connection.</p>";
        return;
    }

    try {
        const token = localStorage.getItem("auth_token");
        let products = [];

        if (token) {
            const res = await fetch(`${API_BASE_URL}/products`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (res.status === 401) {
                window.App.logout();
                return;
            }

            products = await res.json().catch(() => []);
        }

        if (!Array.isArray(products)) {
            products = [];
        }

        const events = [];

        products.forEach((product) => {
            if (!product.openedDate || product.pao == null || product.pao === "") return;

            const opened = new Date(product.openedDate);
            if (Number.isNaN(opened.getTime())) return;

            const pao = Number(product.pao);
            if (Number.isNaN(pao)) return;

            const expiry = new Date(opened);
            expiry.setMonth(expiry.getMonth() + pao);

            const name = product.name || "Product";
            events.push({
                title: `${name} expires`,
                start: expiryToLocalDateKey(expiry),
                allDay: true,
                eventColor: "#ff4d6d",
            });
        });

        if (expiryFullCalendar) {
            expiryFullCalendar.destroy();
            expiryFullCalendar = null;
        }

        calendarEl.innerHTML = "";

        expiryFullCalendar = new FullCalendar.Calendar(calendarEl, {
            initialView: "dayGridMonth",
            events,
            eventColor: "#ff4d6d",
            height: "auto",
            headerToolbar: {
                left: "prev,next today",
                center: "title",
                right: "",
            },
            eventDidMount(info) {
                const name = (info.event.title || "").replace(/\s+expires$/, "");
                info.el.setAttribute("title", `${name} — expires`);
            },
        });

        expiryFullCalendar.render();
    } catch (error) {
        console.error("Error loading expiry calendar:", error);
    }
}

const quotes = [
    "✨ Healthy skin is a reflection of overall wellness.",
    "💖 Invest in your skin. It’s going to represent you for a long time.",
    "🌸 Glow from within, shine on the outside.",
    "🧴 Consistency is the secret to great skin.",
    "🌞 Protect your skin today, thank yourself tomorrow.",
];

function showQuote() {
    const el = document.getElementById("quoteBox");
    if (!el) return;
    const random = Math.floor(Math.random() * quotes.length);
    el.innerText = quotes[random];
}

(function initDashboardPage() {
    window.App.bindSidebarNav();
    window.App.markActivePage();
    window.App.bindLogoutButtons();

    initDailyRoutine();
    renderStreakFromState();

    loadDashboardData();
    loadProductSummary();
    loadExpiryAlerts();
    showQuote();
})();

document.addEventListener("DOMContentLoaded", loadCalendar);

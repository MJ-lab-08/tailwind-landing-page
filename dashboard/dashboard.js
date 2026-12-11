// ========================================
// DIGITALFUTURE ADMIN DASHBOARD
// ========================================


// Select dashboard elements

const themeToggle = document.getElementById("themeToggle");

const menuToggle = document.getElementById("menuToggle");

const sidebar = document.getElementById("sidebar");

const overlay = document.getElementById("sidebarOverlay");

const tableBody = document.getElementById("contactTableBody");

const totalContacts = document.getElementById("totalContacts");

const totalMessages = document.getElementById("totalMessages");

const uniqueEmails = document.getElementById("uniqueEmails");

const recordCount = document.getElementById("recordCount");

const refreshButton = document.getElementById("refreshContacts");

const activityChart = document.getElementById("activityChart");

const chartNote = document.getElementById("chartNote");


// ========================================
// LIGHT AND DARK MODE
// ========================================

function applyTheme(theme) {

    const isLight = theme === "light";

    document.body.classList.toggle("light-mode", isLight);

    themeToggle.textContent = isLight ? "☾" : "☀";

    themeToggle.setAttribute(
        "aria-label",
        isLight ? "Switch to dark mode" : "Switch to light mode"
    );

}


// Restore website's saved theme

function loadTheme() {

    try {

        const savedTheme = localStorage.getItem("theme");

        applyTheme(savedTheme || "dark");

    } catch (error) {

        applyTheme("dark");

        console.error("Unable to load theme:", error);

    }

}


// Switch and save theme

themeToggle.addEventListener("click", () => {

    const isLight = document.body.classList.contains("light-mode");

    const newTheme = isLight ? "dark" : "light";

    applyTheme(newTheme);

    try {

        localStorage.setItem("theme", newTheme);

    } catch (error) {

        console.error("Unable to save theme:", error);

    }

});


// ========================================
// RESPONSIVE MOBILE SIDEBAR
// ========================================

function setSidebar(open) {

    sidebar.classList.toggle("open", open);

    overlay.classList.toggle("visible", open);

    menuToggle.setAttribute("aria-expanded", String(open));

}


menuToggle.addEventListener("click", () => {

    const isOpen = sidebar.classList.contains("open");

    setSidebar(!isOpen);

});


overlay.addEventListener("click", () => {

    setSidebar(false);

});


// Close sidebar using Escape key

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {

        setSidebar(false);

    }

});


// Close mobile sidebar on desktop resize

window.addEventListener("resize", () => {

    if (window.innerWidth > 768) {

        setSidebar(false);

    }

});


// ========================================
// ACTIVE NAVIGATION
// ========================================

const navLinks = document.querySelectorAll(".navigation .nav-link");

navLinks.forEach((link) => {

    link.addEventListener("click", () => {

        navLinks.forEach((item) => {

            item.classList.remove("active");

        });

        link.classList.add("active");

        setSidebar(false);

    });

});


// ========================================
// READ CONTACTS FROM LOCALSTORAGE
// ========================================

function getContacts() {

    const savedContacts = localStorage.getItem("contacts");

    const contacts = JSON.parse(savedContacts || "[]");

    // Check that stored data is an array

    if (!Array.isArray(contacts)) {

        throw new Error("Invalid contacts data");

    }

    return contacts.filter((contact) => {

        return contact && typeof contact === "object";

    });

}


// ========================================
// UPDATE STATISTICS CARDS
// ========================================

function updateStatistics(contacts) {

    totalContacts.textContent = contacts.length;

    // Count non-empty messages

    const messages = contacts.filter((contact) => {

        return String(contact.message || "").trim() !== "";

    });

    totalMessages.textContent = messages.length;


    // Convert emails to lowercase and remove duplicates

    const emails = contacts.map((contact) => {

        return String(contact.email || "")
            .trim()
            .toLowerCase();

    }).filter(Boolean);


    const distinctEmails = new Set(emails);

    uniqueEmails.textContent = distinctEmails.size;

}


// ========================================
// CREATE SAFE TABLE CELLS
// ========================================

function createCell(value) {

    const cell = document.createElement("td");

    cell.textContent = String(value ?? "—");

    return cell;

}


// ========================================
// DISPLAY EMPTY OR ERROR MESSAGE
// ========================================

function showTableMessage(message) {

    tableBody.replaceChildren();

    const row = document.createElement("tr");

    const cell = document.createElement("td");

    cell.colSpan = 4;

    cell.className = "empty-state";

    cell.textContent = message;

    row.appendChild(cell);

    tableBody.appendChild(row);

}


// ========================================
// RENDER CONTACT RECORDS
// ========================================

function renderContacts(contacts) {

    // Remove previous table records

    tableBody.replaceChildren();


    // Display empty state

    if (contacts.length === 0) {

        showTableMessage(
            "No contacts yet. Submit a message from the website."
        );

        recordCount.textContent = "Showing 0 records";

        return;

    }


    // DocumentFragment groups all new rows

    const fragment = document.createDocumentFragment();


    contacts.forEach((contact, index) => {

        const row = document.createElement("tr");

        row.appendChild(createCell(index + 1));

        row.appendChild(createCell(contact.name));

        row.appendChild(createCell(contact.email));

        row.appendChild(createCell(contact.message));

        fragment.appendChild(row);

    });


    // Insert all rows into the table

    tableBody.appendChild(fragment);


    // Update record count

    recordCount.textContent =
        `Showing ${contacts.length} records`;

}


// ========================================
// FORMAT DATE USING LOCAL TIME
// ========================================

function getDateKey(date) {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// ========================================
// BUILD LAST 7 DAYS DATA
// ========================================

function getActivityData(contacts) {

    const days = [];

    const today = new Date();


    // Generate last seven calendar days

    for (let index = 6; index >= 0; index--) {

        const date = new Date(today);

        date.setDate(today.getDate() - index);

        days.push({

            key: getDateKey(date),

            label: date.toLocaleDateString("en-US", {
                weekday: "short"
            }),

            count: 0

        });

    }


    let undated = 0;


    // Count submissions for each day

    contacts.forEach((contact) => {

        if (!contact.createdAt) {

            undated++;

            return;

        }

        const createdDate = new Date(contact.createdAt);

        if (Number.isNaN(createdDate.getTime())) {

            undated++;

            return;

        }

        const key = getDateKey(createdDate);

        const matchedDay = days.find((day) => day.key === key);

        if (matchedDay) {

            matchedDay.count++;

        }

    });

    return { days, undated };

}


// ========================================
// CREATE SVG ELEMENT
// ========================================

function createSVGElement(tag, attributes = {}) {

    const element = document.createElementNS(
        "http://www.w3.org/2000/svg",
        tag
    );

    Object.entries(attributes).forEach(([key, value]) => {

        element.setAttribute(key, value);

    });

    return element;

}


// ========================================
// RENDER ACTIVITY GRAPH
// ========================================

function renderActivityChart(contacts) {

    activityChart.replaceChildren();

    const { days, undated } = getActivityData(contacts);

    const width = 640;

    const height = 200;

    const left = 40;

    const right = 610;

    const top = 15;

    const bottom = 160;


    // Calculate graph scale

    const highest = Math.max(...days.map(day => day.count), 1);

    const maximum = Math.max(4, Math.ceil(highest / 4) * 4);


    // Create responsive SVG

    const svg = createSVGElement("svg", {

        viewBox: `0 0 ${width} ${height}`,

        role: "img",

        "aria-label": "Contact submissions: " +
            days.map(day => `${day.label}: ${day.count}`).join(", ")

    });


    // Define gradient for graph area

    const defs = createSVGElement("defs");

    const gradient = createSVGElement("linearGradient", {

        id: "chartGradient",

        x1: "0%",

        y1: "0%",

        x2: "0%",

        y2: "100%"

    });


    gradient.appendChild(createSVGElement("stop", {

        offset: "0%",

        "stop-color": "#3b82f6",

        "stop-opacity": "0.35"

    }));


    gradient.appendChild(createSVGElement("stop", {

        offset: "100%",

        "stop-color": "#3b82f6",

        "stop-opacity": "0"

    }));


    defs.appendChild(gradient);

    svg.appendChild(defs);


    // Draw horizontal grid lines

    for (let index = 0; index <= 4; index++) {

        const y = bottom - (index / 4) * (bottom - top);

        const line = createSVGElement("line", {

            x1: left,

            y1: y,

            x2: right,

            y2: y,

            stroke: "var(--border)",

            "stroke-dasharray": "5 5"

        });

        svg.appendChild(line);


        // Display vertical axis values

        const label = createSVGElement("text", {

            x: 25,

            y: y + 4,

            fill: "var(--muted)",

            "font-size": "11",

            "text-anchor": "end"

        });

        label.textContent = maximum * index / 4;

        svg.appendChild(label);

    }


    // Calculate position of each data point

    const points = days.map((day, index) => {

        const x = left + (index / 6) * (right - left);

        const y = bottom -
            (day.count / maximum) * (bottom - top);

        return { x, y, ...day };

    });


    const coordinates = points.map((point) => {

        return `${point.x},${point.y}`;

    }).join(" ");


    // Draw gradient area

    svg.appendChild(createSVGElement("polygon", {

        points: `${left},${bottom} ${coordinates} ${right},${bottom}`,

        fill: "url(#chartGradient)"

    }));


    // Draw blue graph line

    svg.appendChild(createSVGElement("polyline", {

        points: coordinates,

        fill: "none",

        stroke: "var(--cyan)",

        "stroke-width": "3",

        "stroke-linejoin": "round",

        "stroke-linecap": "round"

    }));


    // Draw points and weekday labels

    points.forEach((point) => {

        const circle = createSVGElement("circle", {

            cx: point.x,

            cy: point.y,

            r: 4,

            fill: "var(--primary)"

        });

        const tooltip = createSVGElement("title");

        tooltip.textContent =
            `${point.label}: ${point.count} contacts`;

        circle.appendChild(tooltip);

        svg.appendChild(circle);


        const label = createSVGElement("text", {

            x: point.x,

            y: 185,

            fill: "var(--muted)",

            "font-size": "12",

            "text-anchor": "middle"

        });

        label.textContent = point.label;

        svg.appendChild(label);

    });


    activityChart.appendChild(svg);


    // Explain records without timestamps

    chartNote.textContent = undated > 0

        ? `${undated} record(s) have no submission date and are excluded from the graph.`

        : "Activity is calculated from dated contact submissions.";

}


// ========================================
// INITIALIZE AND REFRESH DASHBOARD
// ========================================

function loadDashboard() {

    try {

        const contacts = getContacts();

        updateStatistics(contacts);

        renderContacts(contacts);

        renderActivityChart(contacts);

    } catch (error) {

        console.error("Dashboard loading failed:", error);

        updateStatistics([]);

        renderActivityChart([]);

        showTableMessage("Unable to load contact records.");

        recordCount.textContent = "Records unavailable";

        chartNote.textContent = "Contact data is unavailable.";

    }

}


// Refresh records manually

refreshButton.addEventListener("click", loadDashboard);


// Automatically synchronize changes from other tabs

window.addEventListener("storage", (event) => {

    if (event.key === "contacts" || event.key === null) {

        loadDashboard();

    }

    if (event.key === "theme" || event.key === null) {

        loadTheme();

    }

});


// Load dashboard when page opens

loadTheme();

loadDashboard();
/* =========================================================
   WCSH DIGITAL GUIDELINE ACCESS SYSTEM
   GUIDELINES LOADER
   STATIC / JSON-DRIVEN
   ========================================================= */

let guidelinesData = [];
let activeGuidelines = [];

/* =========================
   LOAD GUIDELINES JSON
========================= */
document.addEventListener("DOMContentLoaded", function () {
    const container = document.getElementById("guidelines-container");
    if (!container) return;

    fetch(getBasePath() + "data/guidelines-data.json")
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to load guidelines data");
            }
            return response.json();
        })
        .then(data => {
            guidelinesData = data.guidelines || [];
            determinePageContext();
        })
        .catch(error => {
            console.error(error);
            container.innerHTML = "<p class='error'>Unable to load guidelines.</p>";
        });
});

/* =========================
   PAGE CONTEXT DETECTION
========================= */
function determinePageContext() {
    const page = document.body.dataset.page;
    const department = document.body.dataset.department;

    if (!department) return;

    activeGuidelines = guidelinesData.filter(g =>
        g.department === department
    );

    renderGuidelines(activeGuidelines);
}

/* =========================
   RENDER GUIDELINES
========================= */
function renderGuidelines(list) {
    const container = document.getElementById("guidelines-container");
    if (!container) return;

    container.innerHTML = "";

    if (list.length === 0) {
        container.innerHTML = "<p>No guidelines available.</p>";
        return;
    }

    list.forEach(item => {
        const card = document.createElement("div");
        card.className = "guideline-card";

        card.innerHTML = `
            <h3>${item.title}</h3>
            <p>${item.description || ""}</p>
            <div class="guideline-meta">
                <span class="badge ${item.type}">${item.type.toUpperCase()}</span>
            </div>
            <button class="btn view-btn">View Guideline</button>
        `;

        card.querySelector(".view-btn").addEventListener("click", function () {
            logDocumentAccess(item.title, "GUIDELINE");
            window.open(item.url, "_blank");
        });

        container.appendChild(card);
    });
}

/* =========================
   SEARCH / FILTER
========================= */
window.filterGuidelines = function (query) {
    const filtered = activeGuidelines.filter(item =>
        item.title.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query))
    );

    renderGuidelines(filtered);
};

/* =========================
   PATH RESOLUTION
========================= */
function getBasePath() {
    const depth = window.location.pathname.split("/").length - 2;
    return "../".repeat(depth);
}

/* =========================================================
   SAFE IMPROVEMENTS (MARKED)
   ========================================================= */

/*
 IMPROVEMENT:
 - Defensive container existence checks
 - Graceful JSON load failure handling
 - Page-context detection via data attributes
 - Decoupled rendering from raw JSON
*/

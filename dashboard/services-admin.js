// ========================================
// DASHBOARD MODULE NAVIGATION
// ========================================

(() => {

    // Select dashboard sections

    const overview =
        document.getElementById("overview");

    const activity =
        document.querySelector(".activity-panel");

    const services =
        document.getElementById("services");

    const contacts =
        document.getElementById("contacts");


    // Select sidebar menu links

    const links =
        document.querySelectorAll("[data-module]");


    // Select dashboard header title

    const heading =
        document.querySelector(".dashboard-header h1");


    // Module titles

    const titles = {

        overview: "Dashboard Overview",

        services: "Services Management",

        contacts: "Contact Inquiries"

    };


    // ========================================
    // SHOW SELECTED MODULE
    // ========================================

    function showModule(module) {

        // Default module

        if (!Object.hasOwn(titles, module)) {

            module = "overview";

        }


        // Show selected section and hide others

        overview.hidden = module !== "overview";

        activity.hidden = module !== "overview";

        services.hidden = module !== "services";

        contacts.hidden = module !== "contacts";


        // Change dashboard heading

        heading.textContent = titles[module];


        // Highlight selected sidebar menu

        links.forEach(link => {

            const active =
                link.dataset.module === module;

            link.classList.toggle("active", active);

            if (active) {

                link.setAttribute("aria-current", "page");

            } else {

                link.removeAttribute("aria-current");

            }

        });


        // Scroll to top

        window.scrollTo(0, 0);

    }


    // ========================================
    // SIDEBAR CLICK EVENTS
    // ========================================

    links.forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            location.hash = link.dataset.module;

            showModule(link.dataset.module);

        });

    });


    // Handle browser back and forward buttons

    window.addEventListener("hashchange", () => {

        showModule(location.hash.slice(1));

    });


    // Show correct module when page loads

    showModule(location.hash.slice(1));

})();


// ========================================
// SHARED MANAGEMENT UI FUNCTIONS
// ========================================

window.ManagementUI = (() => {

    // SVG icons

    const icons = {

        view: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',

        edit: '<path d="m16 3 5 5-12 12-6 1 1-6z"/><path d="m13 6 5 5"/>',

        delete: '<path d="M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>',

        performance: '<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',

        security: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',

        responsive: '<rect x="2" y="3" width="16" height="13" rx="2"/><rect x="16" y="10" width="6" height="12" rx="1"/><path d="M10 16v5M6 21h8"/>',

        innovation: '<path d="m12 2 10 6-10 6L2 8zM2 12l10 6 10-6M2 16l10 6 10-6"/>'

    };


    // ========================================
    // GENERATE SVG ICON
    // ========================================

    function icon(name) {

        return `<svg viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true">

            ${icons[name] || icons.innovation}

        </svg>`;

    }


    // ========================================
    // CREATE HTML ELEMENT
    // ========================================

    function element(tag, className = "", text = "") {

        const node = document.createElement(tag);

        node.className = className;

        node.textContent = String(text);

        return node;

    }


    // ========================================
    // CREATE STATUS LABEL
    // ========================================

    function status(value) {

        return element(

            "span",

            `management-status status-${value.toLowerCase()}`,

            value

        );

    }


    // ========================================
    // CREATE ACTION BUTTONS
    // ========================================

    function actions(id) {

        const container = element(

            "div",

            "management-actions"

        );

        ["view", "edit", "delete"].forEach(action => {

            const button = element(

                "button",

                "management-action"

            );

            button.type = "button";

            button.dataset.action = action;

            button.dataset.id = id;

            button.title = action;

            button.setAttribute("aria-label", action);

            button.innerHTML = icon(action);

            container.appendChild(button);

        });

        return container;

    }


    // ========================================
    // SUCCESS AND ERROR NOTIFICATIONS
    // ========================================

    let toastTimer;

    function notify(message, error = false) {

        const toast = document.getElementById(
            "managementToast"
        );

        clearTimeout(toastTimer);

        toast.textContent = message;

        toast.classList.toggle("error", error);

        toast.hidden = false;

        toastTimer = setTimeout(() => {

            toast.hidden = true;

        }, 3500);

    }


    // ========================================
    // CLOSE POPUP MODALS
    // ========================================

    document.querySelectorAll("[data-close-dialog]")
        .forEach(button => {

            button.addEventListener("click", () => {

                document.getElementById(

                    button.dataset.closeDialog

                ).close();

            });

        });


    // Export reusable functions

    return {

        element,

        icon,

        status,

        actions,

        notify

    };

})();


// ========================================
// SERVICES CRUD MANAGEMENT
// ========================================

(() => {

    const UI = window.ManagementUI;

    const grid = document.getElementById("serviceGrid");

    const search = document.getElementById("serviceSearch");

    const filter = document.getElementById("serviceFilter");

    const addButton = document.getElementById("addService");


    // Service visual icons

    const visuals = [

        "performance",

        "security",

        "responsive",

        "innovation"

    ];


    // ========================================
    // INITIALIZE EXISTING SERVICES
    // ========================================

    async function initializeServices() {

        // Preserve already saved services

        if (ServicesStore.read() !== null) return;


        // Read public website HTML

        const response = await fetch("../index.html");

        if (!response.ok) {

            throw new Error("Unable to load services");

        }

        const html = await response.text();

        const page = new DOMParser()
            .parseFromString(html, "text/html");

        const cards = Array.from(

            page.querySelectorAll("#features article")

        );

        if (!cards.length) {

            throw new Error("No services found");

        }

        ServicesStore.seed(cards);

    }


    // ========================================
    // CREATE SERVICE CARD
    // ========================================

    function createCard(service) {

        const card = UI.element(
            "article", "service-card"
        );


        // Service visual

        const visual = UI.element(
            "div", "service-visual"
        );

        const symbol = UI.element(
            "div", "service-symbol"
        );

        symbol.innerHTML = UI.icon(

            visuals[service.visual] || "innovation"

        );

        visual.appendChild(symbol);


        // Service information

        const content = UI.element(
            "div", "service-card-content"
        );

        content.append(

            UI.element("h3", "", service.title),

            UI.element("p", "", service.description)

        );


        // Status and action buttons

        const footer = UI.element(
            "div", "service-card-footer"
        );

        footer.append(

            UI.status(service.status),

            UI.actions(service.id)

        );

        content.appendChild(footer);

        card.append(visual, content);

        return card;

    }


    // ========================================
    // READ AND DISPLAY SERVICES
    // ========================================

    function renderServices() {

        const services = ServicesStore.read() || [];


        // Update statistics

        document.getElementById("serviceTotal")
            .textContent = services.length;


        document.getElementById("servicePublished")
            .textContent = services.filter(

                service => service.status === "Published"

            ).length;


        document.getElementById("serviceDrafts")
            .textContent = services.filter(

                service => service.status === "Draft"

            ).length;


        // Search and status filtering

        const query = search.value.trim().toLowerCase();

        const visible = services.filter(service => {

            const matchesSearch =

                `${service.title} ${service.description}`
                    .toLowerCase()
                    .includes(query);

            const matchesStatus =

                filter.value === "All" ||

                service.status === filter.value;

            return matchesSearch && matchesStatus;

        });


        // Apply services sorting

        const sortValue = document.getElementById("serviceSort").value;

        const sortedServices = sortRecords(
            visible,
            sortValue,
            "title"
        );


        // Clear old cards

        grid.replaceChildren();


        // Empty state

        if (!visible.length) {

            grid.appendChild(

                UI.element(

                    "p",

                    "catalogue-empty",

                    "No matching services found."

                )

            );

        } else {

            // Render service cards

            sortedServices.forEach(service => {

                grid.appendChild(createCard(service));

            });

        }


        // Update records count

        document.getElementById("serviceCount")
            .textContent =

            `Showing ${visible.length} of ${services.length} services`;

    }


    // ========================================
    // SAFE REFRESH
    // ========================================

    function refreshServices() {

        try {

            renderServices();

        } catch (error) {

            UI.notify("Unable to load services.", true);

            console.error(error);

        }

    }


    // ========================================
    // EVENT LISTENERS
    // ========================================

    search.addEventListener("input", refreshServices);

    filter.addEventListener("change", refreshServices);



    // Sorting event listener

    document.getElementById("serviceSort")
        .addEventListener("change", refreshServices);


    // Detect LocalStorage changes

    window.addEventListener("storage", event => {

        if (event.key === ServicesStore.KEY) {

            refreshServices();

        }

    });


    // ========================================
    // INITIALIZE SERVICES
    // ========================================

    addButton.disabled = true;

    initializeServices()

        .then(() => {

            refreshServices();
            addButton.disabled = false;

        })

        .catch(error => {

            grid.textContent = "Unable to load services.";

            console.error(error);

        });

    // ========================================
    // CREATE SERVICE POPUP
    // ========================================

    const dialog = document.getElementById("serviceDialog");

    const form = document.getElementById("serviceForm");

    const fields = document.getElementById("serviceFields");

    const title = document.getElementById("serviceTitle");

    const description = document.getElementById("serviceDescription");

    const status = document.getElementById("serviceStatus");

    const feedback = document.getElementById("serviceFeedback");

    const saveButton = document.getElementById("saveService");

    const deleteText = document.getElementById("serviceDeleteText");

    let mode = "create";

    let selectedId = null;


    // Open Add Service Popup

    addButton.addEventListener("click", () => {

        mode = "create";

        selectedId = null;

        form.reset();

        feedback.textContent = "";

        fields.hidden = false;

        deleteText.hidden = true;

        saveButton.hidden = false;

        saveButton.className = "primary-button";

        saveButton.textContent = "Save Service";

        title.disabled = false;

        description.disabled = false;

        status.disabled = false;

        document.getElementById("serviceModalTitle")
            .textContent = "Add New Service";

        dialog.showModal();

    });

    // ========================================
    // SAVE NEW SERVICE
    // ========================================

    form.addEventListener("submit", event => {

        event.preventDefault();

        if (mode !== "create") return;

        // Get form values

        const titleValue = title.value.trim();

        const descriptionValue = description.value.trim();

        const statusValue = status.value;


        // Validate title

        if (titleValue.length < 3) {

            feedback.textContent =
                "Service title must contain at least 3 characters.";

            return;

        }


        // Validate description

        if (descriptionValue.length < 10) {

            feedback.textContent =
                "Description must contain at least 10 characters.";

            return;

        }

        if (!["Published", "Draft"].includes(statusValue)) {

            feedback.textContent = "Invalid publication status.";

            return;

        }


        try {

            // Read existing services

            const services = ServicesStore.read() || [];


            // Create new service object

            const newService = {

                id: crypto.randomUUID(),

                title: titleValue,

                description: descriptionValue,

                status: statusValue,

                visual: null,

                createdAt: new Date().toISOString()

            };


            // Add new service

            services.push(newService);


            // Save into LocalStorage

            ServicesStore.save(services);


            // Refresh service cards

            refreshServices();


            // Close popup

            dialog.close();


            // Show success notification

            UI.notify("Service added successfully.");

        } catch (error) {

            feedback.textContent =
                "Unable to create service.";

            console.error(error);

        }

    });

    // ========================================
    // VIEW SERVICE
    // ========================================

    grid.addEventListener("click", event => {

        // Find clicked action button

        const button = event.target.closest(
            "button[data-action][data-id]"
        );

        if (!button) return;

        // Only handle View button

        if (button.dataset.action !== "view") return;

        // Get selected service ID

        const id = button.dataset.id;

        // Find selected service

        const services = ServicesStore.read() || [];

        const service = services.find(
            item => item.id === id
        );

        if (!service) return;

        mode = "view";

        selectedId = id;

        // Display service details

        title.value = service.title;

        description.value = service.description;

        status.value = service.status;

        // Disable editing

        title.disabled = true;

        description.disabled = true;

        status.disabled = true;

        // Reset popup appearance

        fields.hidden = false;

        deleteText.hidden = true;

        feedback.textContent = "";

        saveButton.hidden = true;

        document.getElementById("serviceModalTitle")
            .textContent = "Service Details";

        // Open popup

        dialog.showModal();

    });

    // ========================================
    // OPEN EDIT SERVICE POPUP
    // ========================================

    grid.addEventListener("click", event => {

        const button = event.target.closest(
            "button[data-action][data-id]"
        );

        if (!button) return;

        // Only handle Edit button

        if (button.dataset.action !== "edit") return;

        // Find selected service

        const services = ServicesStore.read() || [];

        const service = services.find(
            item => item.id === button.dataset.id
        );

        if (!service) return;

        mode = "edit";

        selectedId = service.id;

        // Fill existing service details

        title.value = service.title;

        description.value = service.description;

        status.value = service.status;

        // Enable editing

        title.disabled = false;

        description.disabled = false;

        status.disabled = false;

        // Reset popup appearance

        fields.hidden = false;

        deleteText.hidden = true;

        feedback.textContent = "";

        saveButton.hidden = false;

        saveButton.className = "primary-button";

        saveButton.textContent = "Save Changes";

        document.getElementById("serviceModalTitle")
            .textContent = "Edit Service";

        // Open popup

        dialog.showModal();

    });

    // ========================================
    // SAVE UPDATED SERVICE
    // ========================================

    form.addEventListener("submit", event => {

        event.preventDefault();

        // Only handle Edit operation

        if (mode !== "edit") return;

        feedback.textContent = "";

        // Get updated values

        const titleValue = title.value.trim();

        const descriptionValue = description.value.trim();

        const statusValue = status.value;


        // Validate updated values

        if (titleValue.length < 3) {

            feedback.textContent = "Enter a valid service title.";

            return;

        }

        if (descriptionValue.length < 10) {

            feedback.textContent = "Description must contain at least 10 characters.";

            return;

        }

        if (!["Published", "Draft"].includes(statusValue)) {

            feedback.textContent = "Invalid publication status.";

            return;

        }


        try {

            // Read existing services

            const services = ServicesStore.read() || [];

            // Check that the selected service still exists

            if (!services.some(service => service.id === selectedId)) {

                feedback.textContent = "Service no longer exists.";

                return;

            }


            // Update selected service

            const updatedServices = services.map(service => {

                if (service.id === selectedId) {

                    return {

                        ...service,

                        title: titleValue,

                        description: descriptionValue,

                        status: statusValue,

                        updatedAt: new Date().toISOString()

                    };

                }

                return service;

            });


            // Save updated records

            ServicesStore.save(updatedServices);

            // Refresh dashboard

            refreshServices();

            // Close popup

            dialog.close();

            // Success notification

            UI.notify("Service updated successfully.");

        } catch (error) {

            feedback.textContent = "Unable to update service.";

            console.error(error);

        }

    });

    // ========================================
    // OPEN DELETE SERVICE POPUP
    // ========================================

    grid.addEventListener("click", event => {

        const button = event.target.closest(
            "button[data-action][data-id]"
        );

        if (!button) return;

        // Only handle Delete button

        if (button.dataset.action !== "delete") return;

        // Find selected service

        const services = ServicesStore.read() || [];

        const service = services.find(
            item => item.id === button.dataset.id
        );

        if (!service) return;

        mode = "delete";

        selectedId = service.id;

        // Hide normal form fields

        fields.hidden = true;

        title.disabled = true;

        description.disabled = true;

        status.disabled = true;

        // Show delete confirmation

        deleteText.hidden = false;

        deleteText.textContent =
            `Are you sure you want to delete "${service.title}"? This service will also be removed from the public website.`;

        // Reset feedback

        feedback.textContent = "";

        // Change Save button to Delete button

        saveButton.hidden = false;

        saveButton.className = "danger-button";

        saveButton.textContent = "Delete Service";

        document.getElementById("serviceModalTitle")
            .textContent = "Delete Service";

        // Open popup

        dialog.showModal();

        dialog.querySelector(
            ".modal-actions .secondary-button"
        ).focus();

    });

    // ========================================
    // CONFIRM DELETE SERVICE
    // ========================================

    form.addEventListener("submit", event => {

        event.preventDefault();

        // Only handle Delete operation

        if (mode !== "delete") return;

        try {

            // Read existing services

            const services = ServicesStore.read() || [];


            // Check selected service exists

            if (!services.some(service => service.id === selectedId)) {

                feedback.textContent = "Service no longer exists.";

                return;

            }


            // Remove selected service

            const updatedServices = services.filter(

                service => service.id !== selectedId

            );


            // Save remaining services

            ServicesStore.save(updatedServices);


            // Refresh dashboard

            refreshServices();


            // Close popup

            dialog.close();


            // Show success notification

            UI.notify("Service deleted successfully.");

        } catch (error) {

            feedback.textContent = "Unable to delete service.";

            console.error(error);

        }

    });

    // SERVICES CRUD COMPLETE

})();



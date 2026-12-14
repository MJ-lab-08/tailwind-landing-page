// ========================================
// CONTACT INQUIRY MANAGEMENT
// ========================================

window.InquiriesUI = (() => {

    const UI = window.ManagementUI;


    // ========================================
    // UPDATE INQUIRY STATISTICS
    // ========================================

    function updateStats(contacts) {

        const statuses = [
            "New",
            "Pending",
            "Replied",
            "Resolved"
        ];

        statuses.forEach(status => {

            const count = contacts.filter(

                contact => contact.status === status

            ).length;

            document.getElementById("inquiry" + status)
                .textContent = count;

        });

    }


    // ========================================
    // FORMAT RECEIVED DATE
    // ========================================

    function formatDate(value) {

        if (!value) return "Unknown";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {

            return "Unknown";

        }

        return date.toLocaleDateString("en-GB", {

            day: "2-digit",

            month: "short",

            year: "numeric"

        });

    }


    // ========================================
    // CREATE CUSTOMER INFORMATION CELL
    // ========================================

    function createCustomerCell(contact) {

        const cell = document.createElement("td");

        const wrapper = UI.element(
            "div", "customer-cell"
        );

        // Customer avatar

        const avatar = UI.element(

            "div",

            "customer-avatar",

            String(contact.name || "?")
                .charAt(0)
                .toUpperCase()

        );

        // Customer name and email

        const information = UI.element(
            "div", "customer-info"
        );

        information.append(

            UI.element("strong", "", contact.name),

            UI.element("small", "", contact.email)

        );

        wrapper.append(avatar, information);

        cell.appendChild(wrapper);

        return cell;

    }


    // ========================================
    // DISPLAY CUSTOMER INQUIRIES
    // ========================================

    function render(contacts) {

        // Update statistics

        updateStats(contacts);

        // Search and status filtering

        const searchValue = document
            .getElementById("inquirySearch")
            .value.trim().toLowerCase();

        const filterValue = document
            .getElementById("inquiryFilter").value;

        contacts = contacts.filter(contact => {

            const matchesSearch =

                `${contact.name} ${contact.email} ${contact.message}`
                    .toLowerCase()
                    .includes(searchValue);

            const matchesStatus =

                filterValue === "All" ||
                contact.status === filterValue;

            return matchesSearch && matchesStatus;

        });



        // Apply inquiry sorting

        const sortValue = document.getElementById(
            "inquirySort"
        ).value;

        contacts = sortRecords(
            contacts,
            sortValue,
            "name"
        );




        // Clear previous records

        tableBody.replaceChildren();

        // Empty table message

        if (!contacts.length) {

            showTableMessage("No inquiries found.");

            recordCount.textContent = "Showing 0 inquiries";

            return;

        }

        const fragment = document.createDocumentFragment();

        contacts.forEach((contact, index) => {

            const row = document.createElement("tr");


            // Column 1: Serial Number

            row.appendChild(createCell(index + 1));


            // Column 2: Customer

            row.appendChild(createCustomerCell(contact));


            // Column 3: Message

            const messageCell = document.createElement("td");

            messageCell.appendChild(

                UI.element(
                    "div",
                    "inquiry-message-preview",
                    contact.message
                )

            );

            row.appendChild(messageCell);


            // Column 4: Status

            const statusCell = document.createElement("td");

            statusCell.appendChild(

                UI.status(contact.status)

            );

            row.appendChild(statusCell);


            // Column 5: Received Date

            row.appendChild(

                createCell(formatDate(contact.createdAt))

            );


            // Column 6: Action Buttons

            const actionsCell = document.createElement("td");

            actionsCell.appendChild(

                UI.actions(contact.id)

            );

            row.appendChild(actionsCell);

            fragment.appendChild(row);

        });


        // Display all records

        tableBody.appendChild(fragment);

        recordCount.textContent =
            `Showing ${contacts.length} inquiries`;

    }


    // SEARCH EVENT

    document.getElementById("inquirySearch")
        .addEventListener("input", loadDashboard);


    // FILTER EVENT

    document.getElementById("inquiryFilter")
        .addEventListener("change", loadDashboard);


// Listen for inquiry sorting changes

document.getElementById("inquirySort")
    .addEventListener("change", loadDashboard);


    // ========================================
    // VIEW CUSTOMER INQUIRY
    // ========================================

    const dialog = document.getElementById("inquiryDialog");

    const form = document.getElementById("inquiryForm");

    const fields = document.getElementById("inquiryFields");

    const name = document.getElementById("inquiryName");

    const email = document.getElementById("inquiryEmail");

    const message = document.getElementById("inquiryMessage");

    const status = document.getElementById("inquiryStatus");

    const notes = document.getElementById("inquiryNotes");

    const feedback = document.getElementById("inquiryFeedback");

    const saveButton = document.getElementById("saveInquiry");

    const deleteText = document.getElementById("inquiryDeleteText");

    let mode = "view";

    let selectedId = null;


    // Open View Inquiry Popup

    tableBody.addEventListener("click", event => {

        const button = event.target.closest(
            "button[data-action][data-id]"
        );

        if (!button) return;

        if (button.dataset.action !== "view") return;


        // Find selected customer

        const contact = getContacts().find(

            item => item.id === button.dataset.id

        );

        if (!contact) return;

        mode = "view";

        selectedId = contact.id;


        // Display customer details

        name.value = contact.name;

        email.value = contact.email;

        message.value = contact.message;

        status.value = contact.status;

        notes.value = contact.notes || "";


        // Disable editing

        status.disabled = true;

        notes.readOnly = true;


        // Reset popup appearance

        fields.hidden = false;

        deleteText.hidden = true;

        feedback.textContent = "";

        saveButton.hidden = true;

        document.getElementById("inquiryModalTitle")
            .textContent = "Inquiry Details";


        // Open popup

        dialog.showModal();

    });

    // ========================================
    // OPEN UPDATE INQUIRY POPUP
    // ========================================

    tableBody.addEventListener("click", event => {

        const button = event.target.closest(
            "button[data-action][data-id]"
        );

        if (!button) return;

        if (button.dataset.action !== "edit") return;


        // Find selected inquiry

        const contact = getContacts().find(

            item => item.id === button.dataset.id

        );

        if (!contact) return;

        mode = "edit";

        selectedId = contact.id;


        // Display original customer information

        name.value = contact.name;

        email.value = contact.email;

        message.value = contact.message;


        // Display current status and notes

        status.value = contact.status;

        notes.value = contact.notes || "";


        // Enable status and notes editing

        status.disabled = false;

        notes.readOnly = false;


        // Reset popup appearance

        fields.hidden = false;

        deleteText.hidden = true;

        feedback.textContent = "";

        saveButton.hidden = false;

        saveButton.className = "primary-button";

        saveButton.textContent = "Save Changes";


        // Change popup heading

        document.getElementById("inquiryModalTitle")
            .textContent = "Update Inquiry";


        // Open popup

        dialog.showModal();

    });

    // ========================================
    // SAVE UPDATED INQUIRY
    // ========================================

    form.addEventListener("submit", event => {

        event.preventDefault();

        if (mode !== "edit") return;

        feedback.textContent = "";

        try {

            // Read existing contacts

            const contacts = getContacts();


            // Check selected inquiry exists

            if (!contacts.some(contact => contact.id === selectedId)) {

                feedback.textContent = "Inquiry no longer exists.";

                return;

            }


            // Validate inquiry status

            const validStatuses = [
                "New",
                "Pending",
                "Replied",
                "Resolved"
            ];

            if (!validStatuses.includes(status.value)) {

                feedback.textContent = "Invalid status.";

                return;

            }


            // Update selected inquiry

            const updatedContacts = contacts.map(contact => {

                if (contact.id === selectedId) {

                    return {

                        ...contact,

                        status: status.value,

                        notes: notes.value.trim(),

                        updatedAt: new Date().toISOString()

                    };

                }

                return contact;

            });


            // Save updated contacts

            localStorage.setItem(

                "contacts",

                JSON.stringify(updatedContacts)

            );


            // Refresh dashboard

            loadDashboard();


            // Close popup

            dialog.close();


            // Show success notification

            UI.notify("Inquiry updated successfully.");

        } catch (error) {

            feedback.textContent = "Unable to update inquiry.";

            console.error(error);

        }

    });

    // ========================================
    // OPEN DELETE INQUIRY POPUP
    // ========================================

    tableBody.addEventListener("click", event => {

        const button = event.target.closest(
            "button[data-action][data-id]"
        );

        if (!button) return;

        if (button.dataset.action !== "delete") return;


        // Find selected inquiry

        const contact = getContacts().find(
            item => item.id === button.dataset.id
        );

        if (!contact) return;

        mode = "delete";

        selectedId = contact.id;


        // Hide customer information

        fields.hidden = true;


        // Show delete confirmation

        deleteText.hidden = false;

        deleteText.textContent =
            `Are you sure you want to delete the inquiry submitted by "${contact.name}"? This action cannot be undone.`;


        // Clear previous feedback

        feedback.textContent = "";


        // Configure Delete button

        saveButton.hidden = false;

        saveButton.className = "danger-button";

        saveButton.textContent = "Delete Inquiry";


        // Change popup heading

        document.getElementById("inquiryModalTitle")
            .textContent = "Delete Inquiry";


        // Open popup

        dialog.showModal();

        dialog.querySelector(
            ".modal-actions .secondary-button"
        ).focus();

    });

    // ========================================
    // CONFIRM DELETE INQUIRY
    // ========================================

    form.addEventListener("submit", event => {

        event.preventDefault();

        // Only handle Delete operation

        if (mode !== "delete") return;

        feedback.textContent = "";

        try {

            // Read existing contacts

            const contacts = getContacts();


            // Check selected inquiry exists

            if (!contacts.some(contact => contact.id === selectedId)) {

                feedback.textContent = "Inquiry no longer exists.";

                return;

            }


            // Remove selected inquiry

            const updatedContacts = contacts.filter(

                contact => contact.id !== selectedId

            );


            // Save remaining contacts

            localStorage.setItem(

                "contacts",

                JSON.stringify(updatedContacts)

            );


            // Refresh dashboard and statistics

            loadDashboard();


            // Close popup

            dialog.close();


            // Show success notification

            UI.notify("Inquiry deleted successfully.");

        } catch (error) {

            feedback.textContent = "Unable to delete inquiry.";

            console.error(error);

        }

    });

    // CONTACT INQUIRY MANAGEMENT COMPLETE



    return { render };

})();


// Load inquiry records

loadDashboard();
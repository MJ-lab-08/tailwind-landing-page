// ========================================
// REUSABLE CUSTOM DROPDOWN COMPONENT
// ========================================

(() => {

    // Dropdown configuration

    const configurations = [

        { id: "serviceFilter", type: "status" },

        { id: "serviceSort", type: "sort" },

        { id: "inquiryFilter", type: "status" },

        { id: "inquirySort", type: "sort" }

    ];


    // Store initialized dropdowns

    const dropdowns = [];


    // ========================================
    // SVG ICONS
    // ========================================

    const icons = {

        filter: `<path d="M4 7h16M7 12h10M10 17h4"/>`,

        sort: `<path d="M7 4v16m-4-4 4 4 4-4
                       M17 20V4m-4 4 4-4 4 4"/>`,

        chevron: `<path d="m6 9 6 6 6-6"/>`,

        check: `<path d="m5 12 4 4L19 6"/>`,

        default: `<path d="M8 6h13M8 12h13M8 18h13
                          M3 6h.01M3 12h.01M3 18h.01"/>`,

        "name-asc": `<path d="M5 4v16m-3-3 3 3 3-3
                            M12 10l3-6 3 6m-5-2h4
                            M12 15h6l-6 5h6"/>`,

        "name-desc": `<path d="M5 20V4m-3 3 3-3 3 3
                             M12 10l3-6 3 6m-5-2h4
                             M12 15h6l-6 5h6"/>`,

        newest: `<rect x="3" y="5" width="18" height="16" rx="2"/>
                 <path d="M16 3v4M8 3v4M3 10h18
                          M12 13v5m-2-2 2 2 2-2"/>`,

        oldest: `<rect x="3" y="5" width="18" height="16" rx="2"/>
                 <path d="M16 3v4M8 3v4M3 10h18
                          M12 18v-5m-2 2 2-2 2 2"/>`

    };


    function icon(name) {

        return `<svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true">

            ${icons[name] || icons.default}

        </svg>`;

    }


    // ========================================
    // STATUS COLORS
    // ========================================

    const statusColors = {

        All: "#94a3b8",

        New: "#3b82f6",

        Pending: "#f59e0b",

        Replied: "#06b6d4",

        Resolved: "#10b981",

        Published: "#10b981",

        Draft: "#94a3b8"

    };


    // ========================================
    // CREATE HTML ELEMENT
    // ========================================

    function element(tag, className, text = "") {

        const node = document.createElement(tag);

        node.className = className;

        node.textContent = text;

        return node;

    }


    // ========================================
    // CLOSE OTHER DROPDOWNS
    // ========================================

    function closeAll(except = null) {

        dropdowns.forEach(dropdown => {

            if (dropdown !== except) {

                dropdown.close();

            }

        });

    }


    // ========================================
    // CREATE CUSTOM DROPDOWN
    // ========================================

    function createDropdown(select, type) {

        if (!select || select.dataset.customReady) return;


        // Main container

        const wrapper = element(
            "div",
            "df-dropdown"
        );


        // Trigger button

        const trigger = element(
            "button",
            "df-dropdown-trigger"
        );

        trigger.type = "button";

        trigger.setAttribute("aria-expanded", "false");


        // Main dropdown icon

        const mainIcon = element(
            "span",
            "df-dropdown-icon"
        );

        mainIcon.innerHTML = icon(
            type === "sort" ? "sort" : "filter"
        );


        // Selected value label

        const label = element(
            "span",
            "df-dropdown-label"
        );


        // Arrow icon

        const arrow = element(
            "span",
            "df-dropdown-arrow"
        );

        arrow.innerHTML = icon("chevron");

        trigger.append(mainIcon, label, arrow);


        // ========================================
        // OPTIONS CONTAINER
        // ========================================

        const menu = element(
            "div",
            "df-dropdown-menu"
        );

        menu.id = select.id + "-custom-menu";

        menu.hidden = true;

        trigger.setAttribute("aria-controls", menu.id);

        const heading = element(

            "div",

            "df-dropdown-heading",

            type === "sort"
                ? "SORT BY"
                : "FILTER BY STATUS"

        );

        menu.appendChild(heading);


        // Store option buttons

        const optionButtons = [];


        // ========================================
        // UPDATE SELECTED OPTION
        // ========================================

        function syncSelection() {

            const selected = select.selectedOptions[0];

            label.textContent =
                selected?.textContent.trim() || "Select";

            trigger.setAttribute(
                "aria-label",
                `${select.getAttribute("aria-label")
                    || (type === "sort" ? "Sort by" : "Filter by status")}: ${label.textContent}`
            );

            optionButtons.forEach(button => {

                const active =
                    button.dataset.value === select.value;

                button.classList.toggle(
                    "is-selected",
                    active
                );

                button.setAttribute(
                    "aria-pressed",
                    String(active)
                );

            });

        }


        // ========================================
        // OPEN & CLOSE FUNCTIONS
        // ========================================

        function close() {

            wrapper.classList.remove("is-open");

            menu.hidden = true;

            trigger.setAttribute("aria-expanded", "false");

        }


        function open() {

            closeAll(dropdown);

            wrapper.classList.add("is-open");

            menu.hidden = false;

            trigger.setAttribute("aria-expanded", "true");

        }


        // ========================================
        // CREATE EACH OPTION
        // ========================================

        Array.from(select.options).forEach(option => {

            const button = element(
                "button",
                "df-dropdown-option"
            );

            button.type = "button";

            button.dataset.value = option.value;

            button.disabled = option.disabled;


            // Sorting icon or status dot

            if (type === "sort") {

                const optionIcon = element(
                    "span",
                    "df-dropdown-icon"
                );

                optionIcon.innerHTML = icon(option.value);

                button.appendChild(optionIcon);

            } else {

                const dot = element(
                    "span",
                    "df-status-dot"
                );

                dot.style.backgroundColor =
                    statusColors[option.value] || "#94a3b8";

                dot.setAttribute("aria-hidden", "true");

                button.appendChild(dot);

            }


            // Option text

            const text = element(

                "span",

                "df-dropdown-option-text",

                option.textContent.trim()

            );


            // Selected checkmark

            const check = element(
                "span",
                "df-dropdown-check"
            );

            check.innerHTML = icon("check");

            button.append(text, check);


            // Handle option selection

            button.addEventListener("click", () => {

                select.value = option.value;

                syncSelection();

                close();

                trigger.focus();


                // Trigger existing sorting/filter logic

                select.dispatchEvent(

                    new Event("change", {
                        bubbles: true
                    })

                );

            });

            optionButtons.push(button);

            menu.appendChild(button);

        });


        // ========================================
        // TOGGLE DROPDOWN
        // ========================================

        trigger.addEventListener("click", () => {

            if (menu.hidden) {

                open();

            } else {

                close();

            }

        });


        // ========================================
        // KEYBOARD SUPPORT
        // ========================================

        wrapper.addEventListener("keydown", event => {

            if (event.key === "Escape") {

                close();

                trigger.focus();

                event.preventDefault();

                return;

            }

            if (
                event.key !== "ArrowDown" &&
                event.key !== "ArrowUp"
            ) return;

            event.preventDefault();

            const available = optionButtons.filter(
                button => !button.disabled
            );

            if (!available.length) return;

            if (menu.hidden) {

                open();

                const selected = available.find(
                    button => button.dataset.value === select.value
                );

                (selected || available[0]).focus();

                return;

            }

            const currentIndex = available.indexOf(
                document.activeElement
            );

            const direction =
                event.key === "ArrowDown" ? 1 : -1;

            const nextIndex = currentIndex === -1
                ? (direction === 1 ? 0 : available.length - 1)
                : (currentIndex + direction + available.length)
                    % available.length;

            available[nextIndex].focus();

        });


        // Close when keyboard focus leaves dropdown

        wrapper.addEventListener("focusout", event => {

            if (
                event.relatedTarget &&
                !wrapper.contains(event.relatedTarget)
            ) {

                close();

            }

        });


        // ========================================
        // INITIALIZE COMPONENT
        // ========================================

        const dropdown = {

            wrapper,

            close

        };

        dropdowns.push(dropdown);

        wrapper.append(trigger, menu);

        select.insertAdjacentElement(
            "afterend",
            wrapper
        );


        // Keep original select for existing logic

        select.addEventListener(
            "change",
            syncSelection
        );

        syncSelection();

        select.dataset.customReady = "true";

        select.hidden = true;

    }


    // ========================================
    // INITIALIZE ALL FOUR DROPDOWNS
    // ========================================

    configurations.forEach(config => {

        const select = document.getElementById(config.id);

        createDropdown(select, config.type);

    });


    // ========================================
    // CLOSE ON OUTSIDE CLICK
    // ========================================

    document.addEventListener("click", event => {

        dropdowns.forEach(dropdown => {

            if (!dropdown.wrapper.contains(event.target)) {

                dropdown.close();

            }

        });

    });

})();
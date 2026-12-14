const themeToggle = document.getElementById("themeToggle");
const sunIcon = document.getElementById("sunIcon");
const moonIcon = document.getElementById("moonIcon");

const mobileMenu = document.getElementById("mobileMenu");
const mobileMenuLinks = document.querySelectorAll("#mobileMenuPanel a");

const updateThemeIcon = () => {
    const isLight = document.body.classList.contains("light-mode");

    if (isLight) {
        sunIcon.classList.remove("scale-100", "opacity-100", "rotate-0");
        sunIcon.classList.add("scale-0", "opacity-0", "rotate-90");

        moonIcon.classList.remove("scale-0", "opacity-0", "-rotate-90");
        moonIcon.classList.add("scale-100", "opacity-100", "rotate-0");
    } else {
        moonIcon.classList.remove("scale-100", "opacity-100", "rotate-0");
        moonIcon.classList.add("scale-0", "opacity-0", "-rotate-90");

        sunIcon.classList.remove("scale-0", "opacity-0", "rotate-90");
        sunIcon.classList.add("scale-100", "opacity-100", "rotate-0");
    }
};




mobileMenuLinks.forEach((link) => {
    link.addEventListener("click", () => {
        mobileMenu.removeAttribute("open");
    });
});


themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("light-mode");

    updateThemeIcon();

    if (document.body.classList.contains("light-mode")) {

        localStorage.setItem("theme", "light");

    } else {

        localStorage.setItem("theme", "dark");

    }

});



const savedTheme = localStorage.getItem("theme");

if (savedTheme === "light") {
    document.body.classList.add("light-mode");
}

updateThemeIcon();


// Contact Form Validation

const contactForm = document.getElementById("contactForm");
const fullName = document.getElementById("full-name");
const email = document.getElementById("email");
const message = document.getElementById("message");



// ERROR
const nameError = document.getElementById("nameError");
const emailError = document.getElementById("emailError");
const messageError = document.getElementById("messageError");


// Success Notification & Automatic Form Reset
const successMessage = document.getElementById("successMessage");
const successProgress = document.getElementById("successProgress");
let successTimer;



contactForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const nameValue = fullName.value.trim();
    const emailValue = email.value.trim();
    const messageValue = message.value.trim();

    if (nameValue === "") {

        nameError.textContent = "Full name is required";

        fullName.classList.add("border-red-500");

    } else {

        nameError.textContent = "";

        fullName.classList.remove("border-red-500");

    }






    if (emailValue === "") {

        emailError.textContent = "Email is required";
        email.classList.add("border-red-500");

    } else if (email.validity.typeMismatch) {

        emailError.textContent = "Invalid email address";
        email.classList.add("border-red-500");

    } else {

        emailError.textContent = "";
        email.classList.remove("border-red-500");

    }







    if (messageValue === "") {

        messageError.textContent = "Message is required";
        message.classList.add("border-red-500");

    } else if (messageValue.length < 10) {

        messageError.textContent = "Minimum 10 characters required";
        message.classList.add("border-red-500");

    } else if (message.value.length > 200) {

        messageError.textContent = "Maximum 200 characters allowed";
        message.classList.add("border-red-500");

    } else {

        messageError.textContent = "";
        message.classList.remove("border-red-500");

    }


    // ADD TO LOCAL STORAGE
    if (
        nameValue !== "" &&
        emailValue !== "" &&
        !email.validity.typeMismatch &&
        messageValue.length >= 10 &&
        message.value.length <= 200
    ) {
        const newContact = {
            id: crypto.randomUUID(),
            name: nameValue,
            email: emailValue,
            message: messageValue,
            status: "New",
            notes: "",


            // Save submission date and time
            createdAt: new Date().toISOString()
        };

        const contacts = JSON.parse(
            localStorage.getItem("contacts")
        ) || [];

        contacts.push(newContact);

        localStorage.setItem("contacts", JSON.stringify(contacts));

        console.log("Contact saved successfully");

        // Cancel previous timer
        clearTimeout(successTimer);

        // Show success notification
        successMessage.classList.remove("hidden");

        // Restart progress animation
        successProgress.classList.remove("running");

        void successProgress.offsetWidth;

        successProgress.classList.add("running");


        // NEW: Hide notification after 4 seconds
        successTimer = setTimeout(() => {

            successMessage.classList.add("hidden");

        }, 4000);

        // Reset form fields
        contactForm.reset();

        // Reset character counter
        updateCharacterCount();

    }

});




// add characterCount

const characterCount = document.getElementById("characterCount");

function updateCharacterCount() {
    characterCount.textContent = message.value.length + " / 200";
}

message.addEventListener("input", updateCharacterCount);

updateCharacterCount();



// real - time error removal for name 

fullName.addEventListener("input", () => {

    if (fullName.value.trim() !== "") {

        nameError.textContent = "";
        fullName.classList.remove("border-red-500");

    }

});


// real - time error removal for email

email.addEventListener("input", () => {

    if (
        email.value.trim() !== "" &&
        !email.validity.typeMismatch
    ) {

        emailError.textContent = "";
        email.classList.remove("border-red-500");

    }

});



// real - time error removal for name 

message.addEventListener("input", () => {

    if (
        message.value.trim().length >= 10 &&
        message.value.length <= 200
    ) {

        messageError.textContent = "";
        message.classList.remove("border-red-500");

    }

});


// ========================================
// SCROLL NAVIGATION FUNCTIONALITY
// ========================================

(() => {

    // Select required HTML elements

    const backToTopButton =
        document.getElementById("backToTop");

    const scrollProgressBar =
        document.getElementById("scrollProgress");

    const navigationHeader =
        document.querySelector("header");

    // Select all main website sections

    const pageSections =
        document.querySelectorAll("main > section[id]");

    // Select desktop and mobile navigation links
    // Exclude logo and CTA buttons

    const navigationLinks =
        document.querySelectorAll(
            "header nav > div.hidden a[href^='#'], " +
            "#mobileMenuPanel a[href^='#']"
        );


    // ========================================
    // UPDATE SCROLL FUNCTIONALITIES
    // ========================================

    function updateScrollNavigation() {

        // Current vertical scroll position

        const scrollPosition = window.scrollY;


        // 1. Show or hide Back to Top button

        backToTopButton.classList.toggle(
            "visible",
            scrollPosition > 300
        );


        // 2. Calculate scrollable page height

        const scrollableHeight =
            document.documentElement.scrollHeight -
            window.innerHeight;


        // Calculate scrolling percentage

        const scrollPercentage =
            scrollableHeight > 0
                ? (scrollPosition / scrollableHeight) * 100
                : 0;


        // Update progress bar width

        scrollProgressBar.style.width =
            Math.min(100, Math.max(0, scrollPercentage)) + "%";


        // 3. Detect current active section

        let currentSection = "hero";

        const headerHeight =
            navigationHeader.offsetHeight;


        pageSections.forEach((section) => {

            // Get section position on screen

            const sectionTop =
                section.getBoundingClientRect().top;


            // Check whether section has reached navbar

            if (sectionTop <= headerHeight + 30) {

                currentSection = section.id;

            }

        });


        // At page bottom, activate the last section

        if (
            scrollableHeight > 0 &&
            scrollPosition >= scrollableHeight - 5 &&
            pageSections.length > 0
        ) {

            currentSection =
                pageSections[pageSections.length - 1].id;

        }


        // Highlight matching navigation links

        navigationLinks.forEach((link) => {

            const isCurrent =
                link.getAttribute("href") ===
                "#" + currentSection;

            link.classList.toggle(
                "active-nav",
                isCurrent
            );

            // Accessibility support

            if (isCurrent) {

                link.setAttribute(
                    "aria-current",
                    "location"
                );

            } else {

                link.removeAttribute("aria-current");

            }

        });

    }


    // ========================================
    // BACK TO TOP CLICK EVENT
    // ========================================

    backToTopButton.addEventListener("click", () => {

        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        window.scrollTo({

            top: 0,

            behavior: reduceMotion
                ? "instant"
                : "smooth"

        });

    });


    // ========================================
    // LISTEN FOR SCROLL AND RESIZE EVENTS
    // ========================================

    let framePending = false;

    function scheduleScrollUpdate() {

        if (!framePending) {

            framePending = true;

            requestAnimationFrame(() => {

                updateScrollNavigation();

                framePending = false;

            });

        }

    }


    // Execute whenever the user scrolls

    window.addEventListener(
        "scroll",
        scheduleScrollUpdate,
        { passive: true }
    );


    // Execute when screen size changes

    window.addEventListener(
        "resize",
        scheduleScrollUpdate
    );


    // Initial execution when website loads

    updateScrollNavigation();

    // Recalculate after images finish loading

    window.addEventListener(
        "load",
        updateScrollNavigation
    );

})();

// ========================================
// SCROLL REVEAL ANIMATIONS
// ========================================

(() => {

    // Check browser support and motion preference

    if (
        !("IntersectionObserver" in window) ||
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) {
        return;
    }


    // Select feature and contact section headings

    const revealHeadings = document.querySelectorAll(
        "#features > div:first-child, " +
        "#contact > div:first-child"
    );


    // Select all feature cards

    const featureCards = document.querySelectorAll(
        "#features article"
    );


    // Select all contact information cards

    const contactCards = document.querySelectorAll(
        "#contact article"
    );


    // Create IntersectionObserver

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {

            entries.forEach((entry) => {

                // Check if element enters the viewport

                if (entry.isIntersecting) {

                    // Start the reveal animation

                    entry.target.classList.add(
                        "is-revealed"
                    );

                    // Animate each element only once

                    observer.unobserve(entry.target);

                }

            });

        },

        {
            threshold: 0.1
        }

    );


    // Function to prepare reveal elements

    function setupReveal(elements, stagger = false) {

        elements.forEach((element, index) => {

            // Apply initial animation state

            element.classList.add("scroll-reveal");


            // Add delay between cards

            const delay = stagger
                ? (index % 2) * 120
                : 0;


            // Set individual animation delay

            element.style.setProperty(
                "--reveal-delay",
                delay + "ms"
            );


            // Observe the element

            revealObserver.observe(element);

        });

    }


    // Initialize heading animations

    setupReveal(revealHeadings);


    // Initialize feature card animations

    setupReveal(featureCards, true);


    // Initialize contact card animations

    setupReveal(contactCards, true);

})();









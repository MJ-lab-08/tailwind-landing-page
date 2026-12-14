// ========================================
// SHARED SERVICES STORAGE
// ========================================

window.ServicesStore = (() => {

    const KEY = "digitalFutureServices";

    // Read services from LocalStorage

    function read() {

        const data = JSON.parse(
            localStorage.getItem(KEY) || "null"
        );

        if (data !== null && !Array.isArray(data)) {
            throw new Error("Invalid services data");
        }

        return data;

    }


    // Save services into LocalStorage

    function save(services) {

        localStorage.setItem(
            KEY,
            JSON.stringify(services)
        );

    }


    // Convert existing HTML cards into service records

    function seed(cards) {

        const existing = read();

        // Preserve existing saved services

        if (existing !== null) {

            return existing;

        }

        const services = cards.map((card, index) => ({

            id: `original-${index + 1}`,

            title: card.querySelector("h3")
                .textContent.trim(),

            description: card.querySelector("p")
                .textContent.trim(),

            visual: index,

            status: "Published"

        }));

        save(services);

        return services;

    }

    return { KEY, read, save, seed };

})();


// ========================================
// PUBLIC WEBSITE SERVICES
// ========================================

(() => {

    // Select existing feature cards

    const cards = Array.from(
        document.querySelectorAll("#features article")
    );

    // Only execute on the public website

    if (!cards.length) return;

    const grid = cards[0].parentElement;


    // Preserve original card designs

    const templates = cards.map(
        card => card.cloneNode(true)
    );


    // Track rendered cards using unique IDs

    const rendered = new Map(
        cards.map((card, index) => [
            `original-${index + 1}`, card
        ])
    );


    // Create card for newly added services

    function createGenericCard(service) {

        const card = document.createElement("article");

        card.className = "managed-service-card";

        const visual = document.createElement("div");

        visual.className = "managed-service-visual";

        const symbol = document.createElement("span");

        symbol.textContent = "✦";

        visual.appendChild(symbol);

        const title = document.createElement("h3");

        const description = document.createElement("p");

        card.append(visual, title, description);

        return card;

    }


    // Display published services

    function renderServices() {

        const services = ServicesStore.seed(templates);

        const published = services.filter(
            service => service.status === "Published"
        );

        const visibleIds = new Set(
            published.map(service => service.id)
        );


        // Remove deleted or unpublished services

        rendered.forEach((card, id) => {

            if (!visibleIds.has(id)) {

                card.remove();

                rendered.delete(id);

            }

        });


        // Create or update published services

        published.forEach(service => {

            let card = rendered.get(service.id);

            if (!card) {

                card = templates[service.visual]
                    ? templates[service.visual].cloneNode(true)
                    : createGenericCard(service);

                rendered.set(service.id, card);

            }

            card.querySelector("h3").textContent =
                service.title;

            card.querySelector("p").textContent =
                service.description;

            grid.appendChild(card);

        });

    }


    // Initial rendering

    try {

        renderServices();

    } catch (error) {

        console.error("Unable to load services:", error);

    }


    // Automatically detect admin-side changes

    window.addEventListener("storage", event => {

        if (event.key === ServicesStore.KEY) {

            try {

                renderServices();

            } catch (error) {

                console.error(error);

            }

        }

    });

})();
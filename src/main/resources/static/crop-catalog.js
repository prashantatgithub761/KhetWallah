(() => {
    "use strict";

    const groups = window.KhetCropCatalogGroups;
    if (!Array.isArray(groups)) return;

    const crops = groups.flatMap(group => group.crops.map(crop => ({ ...crop, group })));
    const normalise = value => value.normalize("NFKC").trim().toLowerCase();
    const namesFor = crop => [crop.name, crop.hindi, ...(crop.aliases || [])];
    const isHindi = () => window.KhetI18n?.language === "hi";
    const findCrop = name => crops.find(crop => namesFor(crop).some(alias => normalise(alias) === normalise(name)));
    const pageSize = 8;
    const copy = {
        en: {
            title: "Explore crop varieties",
            description: "A guide to crops farmers can list. Check live listings for current prices and availability.",
            search: "Search the crop guide",
            placeholder: "For example, Kesar or Basmati",
            categories: "Crop guide categories",
            all: "All categories",
            more: "Show more crops",
            noMatches: "No guide entries match. Try another crop or choose All categories.",
            browse: "Compare live offers",
            browseAll: "Open full marketplace search",
            clear: "Clear guide filters",
            close: "Close",
            liveMatches: "Live matches",
            sort: "Sort offers",
            priceLow: "Price: low to high",
            priceHigh: "Price: high to low",
            newest: "Newest first",
            loading: "Looking for live offers…",
            empty: "No matching offers are available for pickup right now.",
            error: "Live offers couldn’t load. Try again.",
            retry: "Try again",
            previous: "Previous",
            next: "Next",
            viewListing: "View listing",
            price: (amount) => `${amount} / kg`,
            stock: (amount) => `${amount} kg available`,
            minimum: (amount) => `Minimum ${amount} kg`,
            offerPage: (first, last, total) => `Offers ${first}–${last} of ${total}`,
            varietyPlaceholder: "Choose or type a variety",
            results: (first, total) => first === total
                ? `${total} crop${total === 1 ? "" : "s"} in the guide`
                : `Showing ${first} of ${total} crops`
        },
        hi: {
            title: "फ़सलों की किस्में देखें",
            description: "यह किसानों के लिए फ़सलों की एक सूची है। मौजूदा कीमत और उपलब्धता के लिए लाइव लिस्टिंग देखें।",
            search: "फ़सल या किस्म खोजें",
            placeholder: "जैसे, केसर या बासमती",
            categories: "फ़सल श्रेणियाँ",
            all: "सभी श्रेणियाँ",
            more: "और फ़सलें देखें",
            noMatches: "कोई फ़सल नहीं मिली। दूसरी फ़सल खोजें या सभी श्रेणियाँ चुनें।",
            browse: "लाइव ऑफ़र की तुलना करें",
            browseAll: "बाज़ार में सभी लिस्टिंग खोजें",
            clear: "गाइड फ़िल्टर हटाएँ",
            close: "बंद करें",
            liveMatches: "लाइव ऑफ़र",
            sort: "ऑफ़र क्रम",
            priceLow: "कीमत: कम से ज़्यादा",
            priceHigh: "कीमत: ज़्यादा से कम",
            newest: "सबसे नए पहले",
            loading: "लाइव ऑफ़र खोज रहे हैं…",
            empty: "इस फ़सल का कोई मिलान अभी पिकअप के लिए उपलब्ध नहीं है।",
            error: "लाइव ऑफ़र लोड नहीं हुए। फिर कोशिश करें।",
            retry: "फिर कोशिश करें",
            previous: "पिछला",
            next: "अगला",
            viewListing: "लिस्टिंग देखें",
            price: (amount) => `${amount} / किलो`,
            stock: (amount) => `${amount} किलो उपलब्ध`,
            minimum: (amount) => `कम से कम ${amount} किलो`,
            offerPage: (first, last, total) => `${total} में से ${first}–${last} ऑफ़र`,
            varietyPlaceholder: "किस्म चुनें या लिखें",
            results: (first, total) => first === total
                ? `सूची में ${total} फ़सलें`
                : `${total} में से ${first} फ़सलें दिख रही हैं`
        }
    };
    const labels = () => copy[isHindi() ? "hi" : "en"];
    const localName = item => isHindi() ? item.hindi : (item.name ?? item.label);

    function initialiseGuide(section) {
        const search = document.getElementById("catalog-search");
        const controls = document.getElementById("catalog-groups");
        const grid = document.getElementById("catalog-cards");
        const status = document.getElementById("catalog-status");
        const more = document.getElementById("catalog-more");
        const clear = document.getElementById("catalog-clear");
        const offers = initialiseLiveOffers();
        const buttons = new Map();
        let activeGroup = "";
        let visibleCount = pageSize;

        // The first view includes one crop from each category.
        const featured = groups.map(group => crops.find(crop => crop.group === group));
        const orderedCrops = [...featured, ...crops.filter(crop => !featured.includes(crop))];

        function createCard(crop) {
            const card = document.createElement("article");
            card.className = "catalog-card";
            card.dataset.group = crop.group.id;

            const category = document.createElement("div");
            category.className = "catalog-card-category";

            const icon = document.createElement("span");
            icon.className = "catalog-crop-icon";
            icon.setAttribute("aria-hidden", "true");
            icon.textContent = crop.icon || crop.group.icon;

            const categoryName = document.createElement("span");
            categoryName.textContent = localName(crop.group);
            category.append(icon, categoryName);

            const name = document.createElement("h3");
            name.textContent = localName(crop);

            const varieties = document.createElement("ul");
            varieties.className = "catalog-varieties";
            for (const variety of crop.varieties) {
                const item = document.createElement("li");
                item.textContent = variety;
                varieties.append(item);
            }

            const action = document.createElement("button");
            action.type = "button";
            action.className = "catalog-offers-trigger secondary";
            action.textContent = labels().browse;
            action.setAttribute("aria-label", `${labels().browse} · ${localName(crop)}`);
            action.setAttribute("aria-haspopup", "dialog");
            action.addEventListener("click", () => offers.open(crop, action));

            card.append(category, name, varieties, action);
            return card;
        }

        function render(previouslyVisible = 0) {
            const words = normalise(search.value).split(/\s+/).filter(Boolean);
            const matches = orderedCrops.filter(crop => {
                if (activeGroup && crop.group.id !== activeGroup) return false;
                const searchText = normalise([...namesFor(crop), ...crop.varieties].join(" "));
                return words.every(word => searchText.includes(word));
            });
            const visible = matches.slice(0, visibleCount);
            grid.replaceChildren(...visible.map(createCard));
            status.textContent = matches.length
                ? labels().results(visible.length, matches.length)
                : labels().noMatches;
            more.hidden = visible.length >= matches.length;
            clear.hidden = !words.length && !activeGroup;

            if (previouslyVisible) {
                grid.children[previouslyVisible]?.querySelector("button")?.focus();
            }
        }

        for (const group of [{id: ""}, ...groups]) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "secondary";
            button.setAttribute("aria-pressed", String(group.id === activeGroup));
            button.addEventListener("click", () => {
                buttons.get(activeGroup).button.setAttribute("aria-pressed", "false");
                activeGroup = group.id;
                button.setAttribute("aria-pressed", "true");
                visibleCount = pageSize;
                render();
            });
            controls.append(button);
            buttons.set(group.id, {button, group});
        }

        function refreshCopy() {
            document.querySelectorAll("[data-catalog-copy]").forEach(element => {
                element.textContent = labels()[element.dataset.catalogCopy];
            });
            search.placeholder = labels().placeholder;
            controls.setAttribute("aria-label", labels().categories);
            for (const {button, group} of buttons.values()) {
                button.textContent = group.id ? `${group.icon} ${localName(group)}` : labels().all;
            }
            render();
            offers.refreshCopy();
        }

        clear.addEventListener("click", () => {
            search.value = "";
            buttons.get(activeGroup).button.setAttribute("aria-pressed", "false");
            activeGroup = "";
            buttons.get("").button.setAttribute("aria-pressed", "true");
            visibleCount = pageSize;
            render();
            search.focus();
        });
        search.addEventListener("input", () => {
            visibleCount = pageSize;
            render();
        });
        more.addEventListener("click", () => {
            const previousCount = visibleCount;
            visibleCount += pageSize;
            render(previousCount);
        });
        document.addEventListener("khet:languagechange", refreshCopy);
        refreshCopy();
        section.hidden = false;
    }

    function initialiseLiveOffers() {
        const dialog = document.getElementById("catalog-offers");
        const heading = document.getElementById("catalog-offers-title");
        const close = document.getElementById("catalog-offers-close");
        const sort = document.getElementById("catalog-offers-sort");
        const status = document.getElementById("catalog-offers-status");
        const list = document.getElementById("catalog-offers-list");
        const retry = document.getElementById("catalog-offers-retry");
        const pages = document.getElementById("catalog-offers-pages");
        const previous = document.getElementById("catalog-offers-previous");
        const next = document.getElementById("catalog-offers-next");
        const browseAll = document.getElementById("catalog-offers-all");
        const offersPerPage = 3;
        const timeoutMs = 15000;
        let crop;
        let opener;
        let request;
        let page = 0;
        let result;
        let state = "loading";

        function createOffer(offer, numbers, currency) {
            const item = document.createElement("li");
            item.className = "catalog-offer";

            const title = document.createElement("h3");
            title.textContent = offer.produceName;
            const price = document.createElement("strong");
            price.className = "catalog-offer-price";
            price.textContent = labels().price(currency.format(offer.pricePerKg));

            const top = document.createElement("div");
            top.className = "catalog-offer-top";
            top.append(title, price);

            const seller = document.createElement("p");
            seller.textContent = [offer.farmerName, offer.pickupArea].filter(Boolean).join(" · ");

            const details = document.createElement("p");
            details.textContent = [
                offer.variety,
                labels().stock(numbers.format(offer.availableQuantityKg)),
                labels().minimum(numbers.format(offer.minimumOrderQuantityKg))
            ].filter(Boolean).join(" · ");

            const link = document.createElement("a");
            link.className = "catalog-live-link";
            link.href = `/listing.html?id=${encodeURIComponent(offer.id)}`;
            link.textContent = labels().viewListing;
            link.setAttribute("aria-label", `${labels().viewListing} · ${offer.produceName} · ${offer.pickupArea}`);

            item.append(top, seller, details, link);
            return item;
        }

        function renderOffers() {
            const loading = state === "loading";
            list.setAttribute("aria-busy", String(loading));
            retry.hidden = state !== "error";
            previous.disabled = loading || state === "error" || page === 0;
            next.disabled = loading || state === "error" || !result || page + 1 >= result.totalPages;

            if (state !== "loaded") {
                list.replaceChildren();
                status.textContent = labels()[state];
                return;
            }

            pages.hidden = result.totalPages <= 1;
            if (!result.content.length) {
                list.replaceChildren();
                status.textContent = labels().empty;
                return;
            }

            const locale = isHindi() ? "hi-IN" : "en-IN";
            const numbers = new Intl.NumberFormat(locale, {maximumFractionDigits: 2});
            const currency = new Intl.NumberFormat(locale, {style: "currency", currency: "INR"});
            list.replaceChildren(...result.content.map(offer => createOffer(offer, numbers, currency)));
            const offset = page * offersPerPage;
            status.textContent = labels().offerPage(offset + 1, offset + result.content.length, result.totalElements);
        }

        async function loadOffers(targetPage) {
            request?.abort();
            const controller = new AbortController();
            request = controller;
            page = targetPage;
            state = "loading";
            const params = new URLSearchParams({
                produceName: crop.name,
                inStockOnly: "true",
                sort: sort.value
            });
            browseAll.href = `/?${params}#marketplace-title`;
            params.set("page", String(targetPage));
            params.set("size", String(offersPerPage));
            renderOffers();

            const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
            try {
                const response = await fetch(`/api/listings?${params}`, {
                    headers: {Accept: "application/json"}, redirect: "error", signal: controller.signal
                });
                if (!response.ok) throw new Error("Live offers unavailable");
                const data = await response.json();
                if (request !== controller || !dialog.open) return;
                if (!Array.isArray(data?.content) || !Number.isInteger(data.totalElements)
                        || !Number.isInteger(data.totalPages)) throw new Error("Unexpected live offer response");
                if (targetPage > 0 && data.content.length === 0) {
                    void loadOffers(0);
                    return;
                }
                result = data;
                state = "loaded";
            } catch {
                if (request !== controller || !dialog.open) return;
                state = "error";
            } finally {
                window.clearTimeout(timeout);
                if (request === controller && dialog.open) renderOffers();
            }
        }

        close.addEventListener("click", () => dialog.close());
        sort.addEventListener("change", () => loadOffers(0));
        retry.addEventListener("click", () => loadOffers(page));
        previous.addEventListener("click", () => loadOffers(page - 1));
        next.addEventListener("click", () => loadOffers(page + 1));
        dialog.addEventListener("close", () => {
            request?.abort();
            request = null;
            (opener?.isConnected ? opener : document.getElementById("catalog-search")).focus();
        });

        return {
            open(selectedCrop, trigger) {
                if (dialog.open) return;
                crop = selectedCrop;
                opener = trigger;
                sort.value = "price_asc";
                heading.textContent = localName(crop);
                pages.hidden = true;
                result = undefined;
                dialog.showModal();
                void loadOffers(0);
            },
            refreshCopy() {
                if (!dialog.open) return;
                heading.textContent = localName(crop);
                renderOffers();
            }
        };
    }

    function initialiseSellerSuggestions() {
        const cropInput = document.getElementById("produce-name");
        const varietyInput = document.getElementById("crop-variety");
        const cropOptions = document.getElementById("catalog-crop-options");
        const varietyOptions = document.getElementById("catalog-variety-options");
        if (!cropInput || !varietyInput || !cropOptions || !varietyOptions) return;

        function updateVarieties() {
            const crop = findCrop(cropInput.value);
            varietyOptions.replaceChildren(...(crop?.varieties || []).map(variety => {
                const option = document.createElement("option");
                option.value = variety;
                return option;
            }));
        }

        function refreshCopy() {
            cropOptions.replaceChildren(...crops.map(crop => {
                const option = document.createElement("option");
                option.value = crop.name;
                if (isHindi()) option.label = crop.hindi;
                return option;
            }));
            varietyInput.placeholder = labels().varietyPlaceholder;
            updateVarieties();
        }

        cropInput.addEventListener("input", updateVarieties);
        document.addEventListener("khet:languagechange", refreshCopy);
        refreshCopy();
    }

    const section = document.getElementById("crop-catalog");
    if (section) initialiseGuide(section);
    initialiseSellerSuggestions();
})();

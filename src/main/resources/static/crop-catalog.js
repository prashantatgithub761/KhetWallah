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
            browse: "Find live listings",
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
            browse: "लाइव लिस्टिंग देखें",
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

            const link = document.createElement("a");
            link.className = "catalog-live-link";
            const params = new URLSearchParams({produceName: crop.name});
            link.href = `/?${params}#marketplace-title`;
            link.textContent = labels().browse;
            link.setAttribute("aria-label", `${labels().browse} · ${localName(crop)}`);

            card.append(category, name, varieties, link);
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

            if (previouslyVisible) {
                grid.children[previouslyVisible]?.querySelector("a")?.focus();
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
        }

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

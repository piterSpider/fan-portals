
// ==========================================
// BRAWL STARS — ЛОГИКА СТРАНИЦЫ ПЕРСОНАЖЕЙ
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    // Получаем базу персонажей
    const brawlers = window.BRAWLERS || [];

    // Элементы страницы
    const grid = document.getElementById("charactersGrid");
    const searchInput = document.getElementById("brawlerSearch");
    const roleFilter = document.getElementById("roleFilter");

    const resultsCount = document.getElementById("resultsCount");
    const emptyMessage = document.getElementById("emptyMessage");

    const resetButton = document.getElementById("resetFilters");
    const emptyReset = document.getElementById("emptyReset");

    const modal = document.getElementById("brawlerModal");
    const modalContent = document.getElementById("modalContent");
    const closeModalButton = document.getElementById("closeModal");

    const heroBrawlerCount = document.getElementById("heroBrawlerCount");

    // Запоминаем элемент, с которого открыли окно
    let lastFocusedElement = null;

    // Проверяем наличие базы
    if (!grid || !searchInput || !roleFilter || !modal) {
        console.error("Не удалось найти необходимые элементы страницы.");
        return;
    }

    // Количество персонажей
    heroBrawlerCount.textContent = brawlers.length;


    // ======================================
    // ВСПОМОГАТЕЛЬНАЯ ФУНКЦИЯ
    // ======================================

    function normalizeText(text) {
        return String(text || "")
            .toLocaleLowerCase("ru")
            .trim();
    }


    // Безопасное преобразование текста для HTML
    function escapeHTML(text) {
        return String(text || "").replace(/[&<>"']/g, character => {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];
        });
    }


    // ======================================
    // СОЗДАНИЕ КАРТОЧКИ
    // ======================================

    function createBrawlerCard(brawler) {

        const card = document.createElement("button");

        card.type = "button";
        card.className = "brawler-card";

        card.setAttribute(
            "aria-label",
            `Подробнее о персонаже ${brawler.name}`
        );

        const imageBox = document.createElement("div");
        imageBox.className = "brawler-card-image";

        const image = document.createElement("img");

        image.src = `images/characteres/${brawler.image}`;
        image.alt = brawler.name;
        image.loading = "lazy";

        image.addEventListener("error", () => {

            image.style.display = "none";

            if (!imageBox.querySelector(".image-error")) {

                const fallback = document.createElement("div");

                fallback.className = "image-error";
                fallback.textContent = "★";

                imageBox.appendChild(fallback);
            }

        }, { once: true });

        imageBox.appendChild(image);


        const info = document.createElement("div");
        info.className = "brawler-card-info";

        const role = document.createElement("span");
        role.className = "brawler-role";
        role.textContent = brawler.roleLabel;

        const name = document.createElement("h3");
        name.textContent = brawler.name;

        const englishName = document.createElement("span");
        englishName.className = "brawler-english-name";
        englishName.textContent = brawler.englishName;

        const description = document.createElement("p");
        description.className = "brawler-short-description";
        description.textContent = brawler.description;

        const more = document.createElement("span");
        more.className = "brawler-more";
        more.textContent = "ПОДРОБНЕЕ →";

        info.appendChild(role);
        info.appendChild(name);
        info.appendChild(englishName);
        info.appendChild(description);
        info.appendChild(more);

        card.appendChild(imageBox);
        card.appendChild(info);

        // Открытие подробной информации
        card.addEventListener("click", () => {
            openBrawlerModal(brawler);
        });

        return card;
    }


    // ======================================
    // ОТОБРАЖЕНИЕ ПЕРСОНАЖЕЙ
    // ======================================

    function renderBrawlers() {

        const search = normalizeText(searchInput.value);
        const selectedRole = roleFilter.value;

        const filteredBrawlers = brawlers.filter(brawler => {

            const matchesSearch =
                normalizeText(brawler.name).includes(search) ||
                normalizeText(brawler.englishName).includes(search) ||
                normalizeText(brawler.description).includes(search) ||
                normalizeText(brawler.roleLabel).includes(search);

            const matchesRole =
                selectedRole === "all" ||
                brawler.role === selectedRole;

            return matchesSearch && matchesRole;
        });

        // Очищаем старые карточки
        grid.replaceChildren();

        // Создаём новые карточки
        filteredBrawlers.forEach(brawler => {

            const card = createBrawlerCard(brawler);

            grid.appendChild(card);

        });

        // Обновляем количество найденных бойцов
        resultsCount.textContent = filteredBrawlers.length;

        // Показываем сообщение, если ничего не найдено
        emptyMessage.hidden = filteredBrawlers.length !== 0;

        grid.hidden = filteredBrawlers.length === 0;

    }


    // ======================================
    // ОТКРЫТИЕ ОКНА ПЕРСОНАЖА
    // ======================================

    function openBrawlerModal(brawler) {

        lastFocusedElement = document.activeElement;

        modalContent.replaceChildren();

        const content = document.createElement("div");
        content.className = "modal-brawler-layout";

        const imageContainer = document.createElement("div");
        imageContainer.className = "modal-brawler-image";

        const image = document.createElement("img");

        image.src = `images/characteres/${brawler.image}`;
        image.alt = brawler.name;

        image.addEventListener("error", () => {
            image.style.display = "none";

            const fallback = document.createElement("div");
            fallback.className = "image-error modal-image-error";
            fallback.textContent = "★";

            imageContainer.appendChild(fallback);
        }, { once: true });

        imageContainer.appendChild(image);


        const details = document.createElement("div");
        details.className = "modal-brawler-details";

        const category = document.createElement("span");
        category.className = "brawler-role";
        category.textContent = brawler.roleLabel;

        const heading = document.createElement("h2");
        heading.id = "modalName";
        heading.textContent = brawler.name;

        const english = document.createElement("span");
        english.className = "brawler-english-name";
        english.textContent = brawler.englishName;

        const descriptionTitle = document.createElement("h3");
        descriptionTitle.textContent = "О персонаже";

        const description = document.createElement("p");
        description.textContent = brawler.description;

        const attackTitle = document.createElement("h3");
        attackTitle.textContent = "Основная атака";

        const attack = document.createElement("p");
        attack.textContent = brawler.attack;

        const superTitle = document.createElement("h3");
        superTitle.textContent = "Суперспособность";

        const superDescription = document.createElement("p");
        superDescription.textContent = brawler.super;

        details.appendChild(category);
        details.appendChild(heading);
        details.appendChild(english);
        details.appendChild(descriptionTitle);
        details.appendChild(description);
        details.appendChild(attackTitle);
        details.appendChild(attack);
        details.appendChild(superTitle);
        details.appendChild(superDescription);

        content.appendChild(imageContainer);
        content.appendChild(details);

        modalContent.appendChild(content);

        modal.hidden = false;
        modal.setAttribute("aria-hidden", "false");

        document.body.classList.add("modal-open");

        closeModalButton.focus();

    }


    // ======================================
    // ЗАКРЫТИЕ ОКНА
    // ======================================

    function closeModal() {

        modal.hidden = true;
        modal.setAttribute("aria-hidden", "true");

        document.body.classList.remove("modal-open");

        modalContent.replaceChildren();

        if (lastFocusedElement) {
            lastFocusedElement.focus();
            lastFocusedElement = null;
        }

    }

    closeModalButton.addEventListener("click", closeModal);

    // Закрытие при нажатии на затемнение
    modal.addEventListener("click", event => {

        if (event.target.matches("[data-close-modal]")) {
            closeModal();
        }

    });

    // Закрытие клавишей Escape
    document.addEventListener("keydown", event => {

        if (event.key === "Escape" && !modal.hidden) {
            closeModal();
        }

    });


    // ======================================
    // ПОИСК И ФИЛЬТРАЦИЯ
    // ======================================

    searchInput.addEventListener("input", renderBrawlers);

    roleFilter.addEventListener("change", renderBrawlers);


    // ======================================
    // СБРОС ФИЛЬТРОВ
    // ======================================

    function resetFilters() {

        searchInput.value = "";
        roleFilter.value = "all";

        renderBrawlers();

    }

    resetButton.addEventListener("click", resetFilters);
    emptyReset.addEventListener("click", resetFilters);


    // ======================================
    // ПЕРВЫЙ ЗАПУСК
    // ======================================

    renderBrawlers();

    console.log("Brawl Stars: каталог персонажей загружен!");

});

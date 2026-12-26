
const grid = document.getElementById("charactersGrid");
const searchInput = document.getElementById("searchInput");
const counter = document.getElementById("counter");
const filterButtons = document.querySelectorAll(".filter-btn");

let currentCategory = "all";

// Создание карточек персонажей
function renderCharacters() {

    const searchText = searchInput.value
        .toLowerCase()
        .trim();

    const filteredCharacters = characters.filter(character => {

        const matchesSearch =
            character.name.toLowerCase().includes(searchText);

        const matchesCategory =
            currentCategory === "all" ||
            character.category === currentCategory;

        return matchesSearch && matchesCategory;
    });

    grid.innerHTML = "";

    counter.textContent =
        `Персонажей: ${filteredCharacters.length} из ${characters.length}`;

    // Если персонажи не найдены
    if (filteredCharacters.length === 0) {
        grid.innerHTML = `
            <div class="empty-message">
                😕 Персонажи не найдены!
                <br><br>
                Попробуй изменить поисковый запрос.
            </div>
        `;
        return;
    }

    // Создание карточек
    filteredCharacters.forEach(character => {

        const card = document.createElement("article");
        card.className = "character-card";

        let categoryName = "Другие персонажи";

        if (character.category === "main") {
            categoryName = "Главный персонаж";
        }

        if (character.category === "villain") {
            categoryName = "Противник";
        }

        // Изображение
        const imageContainer = document.createElement("div");
        imageContainer.className = "character-image";

        const image = document.createElement("img");

        image.src = `images/characters/${character.image}`;
        image.alt = character.name;
        image.loading = "lazy";

        // Если изображение не найдено
        image.onerror = function () {
            imageContainer.innerHTML = `
                <span style="color:#333;font-size:14px;">
                    Изображение не найдено
                </span>
            `;
        };

        imageContainer.appendChild(image);

        // Информация
        const info = document.createElement("div");
        info.className = "character-info";

        const title = document.createElement("h2");
        title.textContent = character.name;

        const description = document.createElement("p");
        description.textContent = character.description;

        const category = document.createElement("span");
        category.className = "category";
        category.textContent = categoryName;

        info.appendChild(title);
        info.appendChild(description);
        info.appendChild(category);

        card.appendChild(imageContainer);
        card.appendChild(info);

        grid.appendChild(card);
    });
}

// Поиск персонажей
searchInput.addEventListener("input", renderCharacters);

// Переключение категорий
filterButtons.forEach(button => {

    button.addEventListener("click", function () {

        currentCategory = this.dataset.category;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        renderCharacters();
    });
});

// Первоначальная загрузка
renderCharacters();


const grid = document.getElementById("character-grid");
const search = document.getElementById("character-search");
const filters = document.querySelectorAll("[data-filter]");
const count = document.getElementById("character-count");
const empty = document.getElementById("character-empty");

const typeNames = {
    peaceful: "Мирный",
    hostile: "Враждебный",
    neutral: "Нейтральный"
};

let currentFilter = "all";

function renderCharacters() {
    const query = search.value.trim().toLowerCase();

    const filtered = characters.filter(character => {
        const matchesName = character.name.toLowerCase().includes(query);
        const matchesType =
            currentFilter === "all" || character.type === currentFilter;

        return matchesName && matchesType;
    });

    grid.replaceChildren();

    filtered.forEach(character => {
        const card = document.createElement("article");
        card.className = "character-card";

        const picture = document.createElement("div");
        picture.className = "character-picture";

        const img = document.createElement("img");
        img.src = "images/characters/" + character.image;
        img.alt = character.name;
        img.loading = "lazy";
        picture.appendChild(img);

        const content = document.createElement("div");
        content.className = "character-content";

        const tag = document.createElement("span");
        tag.className = "character-type " + character.type;
        tag.textContent = typeNames[character.type];

        const title = document.createElement("h2");
        title.textContent = character.name;

        const description = document.createElement("p");
        description.textContent = character.description;

        const location = document.createElement("p");
        location.className = "character-location";
        location.textContent = "Место обитания: " + character.location;

        content.append(tag, title, description, location);
        card.append(picture, content);
        grid.appendChild(card);
    });

    count.textContent = `Показано: ${filtered.length} из ${characters.length}`;
    empty.hidden = filtered.length !== 0;
}

search.addEventListener("input", renderCharacters);

filters.forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        filters.forEach(item => {
            const selected = item === button;
            item.classList.toggle("selected", selected);
            item.setAttribute("aria-pressed", String(selected));
        });

        renderCharacters();
    });
});

renderCharacters();

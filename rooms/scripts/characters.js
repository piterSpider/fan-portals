
// =====================================
// НАСТРОЙКИ
// =====================================

// Скорость смены лиц А-200 в миллисекундах.
// Чем меньше число, тем быстрее анимация.

const A200_ANIMATION_SPEED = 120;


// =====================================
// СОЗДАНИЕ КАРТОЧЕК ПЕРСОНАЖЕЙ
// =====================================

const charactersList = document.getElementById("characters-list");

charactersData.forEach(character => {

    const card = document.createElement("article");

    card.classList.add("character-card");

    card.innerHTML = `

        <div class="character-card-image">

            <img
                src="${character.image}"
                alt="${character.name}"
            >

        </div>

        <div class="character-card-content">

            <span class="character-code">
                ${character.code}
            </span>

            <h2>${character.name}</h2>

            <p>${character.description}</p>

            <a href="#${character.id}-section" class="character-button">
                Подробнее →
            </a>

        </div>

    `;

    charactersList.appendChild(card);

});


// =====================================
// СОЗДАНИЕ ГАЛЕРЕИ ЛИЦ
// =====================================

function createFacesGallery(character, containerId) {

    const gallery = document.getElementById(containerId);

    if (!gallery) return;

    character.faces.forEach((face, index) => {

        const faceCard = document.createElement("div");

        faceCard.classList.add("face-card");

        const imagePath = character.facesFolder + face;

        faceCard.innerHTML = `

            <div class="face-image">

                <img
                    src="${imagePath}"
                    alt="${character.name} — лицо ${index + 1}"
                    loading="lazy"
                >

            </div>

            <p>Лицо ${index + 1}</p>

        `;

        gallery.appendChild(faceCard);

    });

}


// =====================================
// ГАЛЕРЕЯ А-60
// =====================================

const a60 = charactersData.find(
    character => character.id === "a60"
);

if (a60) {

    createFacesGallery(a60, "a60-faces");

}


// =====================================
// ГАЛЕРЕЯ А-200
// =====================================

const a200 = charactersData.find(
    character => character.id === "a200"
);

if (a200) {

    createFacesGallery(a200, "a200-faces");

}


// =====================================
// АНИМАЦИЯ А-200
// =====================================

function startA200Animation() {

    const animationImage = document.getElementById("a200-animation");

    if (!animationImage || !a200) return;

    let currentFace = 0;

    // Первое лицо

    animationImage.src =
        a200.facesFolder + a200.faces[currentFace];


    // Автоматическая смена изображений

    setInterval(() => {

        currentFace++;

        // Возвращаемся к первому лицу
        // после последнего

        if (currentFace >= a200.faces.length) {
            currentFace = 0;
        }

        animationImage.src =
            a200.facesFolder + a200.faces[currentFace];

    }, A200_ANIMATION_SPEED);

}


// =====================================
// ЗАПУСК
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    startA200Animation();

});

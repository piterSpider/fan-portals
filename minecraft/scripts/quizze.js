const $ = id => document.getElementById(id);

const menu = $("quiz-menu");
const game = $("quiz-game");
const result = $("quiz-result");
const list = $("quiz-list");
const nextButton = $("quiz-next");

let currentQuiz = null;
let index = 0;
let score = 0;
let selected = [];
let locked = false;

function showScreen(screen) {
    [menu, game, result].forEach(item => {
        item.hidden = item !== screen;
    });
}

function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function renderMenu() {
    list.replaceChildren();

    quizzes.forEach(quiz => {
        const card = make("article", "quiz-card");
        const icon = make("div", "quiz-icon", quiz.icon);
        const title = make("h3", "", quiz.title);
        const description = make("p", "", quiz.description);
        const count = make("p", "quiz-muted",
            `Вопросов: ${quiz.questions.length}`);
        const button = make("button", "quiz-btn", "Начать →");

        button.type = "button";
        button.addEventListener("click", () => startQuiz(quiz));

        card.append(icon, title, description, count, button);
        list.appendChild(card);
    });
}

function startQuiz(quiz) {
    currentQuiz = quiz;
    index = 0;
    score = 0;
    selected = [];
    locked = false;

    $("quiz-title").textContent = quiz.title;
    showScreen(game);
    renderQuestion();
}

function renderQuestion() {
    const question = currentQuiz.questions[index];
    const total = currentQuiz.questions.length;

    locked = false;
    $("quiz-progress").textContent = `Вопрос ${index + 1} из ${total}`;
    $("quiz-progress-bar").style.width = `${index / total * 100}%`;
    $("quiz-question").textContent = question.question;
    $("quiz-feedback").textContent = "";
    $("quiz-answers").replaceChildren();
    nextButton.hidden = true;
    nextButton.textContent = index === total - 1
        ? "Показать результат"
        : "Следующий вопрос →";

    question.answers.forEach((answer, answerIndex) => {
        const button = make("button", "quiz-answer", answer);
        button.type = "button";
        button.addEventListener("click", () => chooseAnswer(answerIndex));
        $("quiz-answers").appendChild(button);
    });

    $("quiz-question").focus();
}

function chooseAnswer(answerIndex) {
    if (locked) return;
    locked = true;
    selected.push(answerIndex);

    const question = currentQuiz.questions[index];
    const buttons = $("quiz-answers").querySelectorAll("button");

    buttons.forEach((button, i) => {
        button.disabled = true;

        if (currentQuiz.mode === "facts") {
            if (i === question.correct) button.classList.add("right");
            if (i === answerIndex && i !== question.correct) {
                button.classList.add("wrong");
            }
        } else if (i === answerIndex) {
            button.classList.add("chosen");
        }
    });

    if (currentQuiz.mode === "facts") {
        const correct = answerIndex === question.correct;
        if (correct) score++;

        $("quiz-feedback").textContent = correct
            ? `Верно! ${question.explanation}`
            : `Неверно. Ответ: ${question.answers[question.correct]}. ${question.explanation}`;
    } else {
        $("quiz-feedback").textContent = "Ответ выбран.";
    }

    $("quiz-progress-bar").style.width =
        `${(index + 1) / currentQuiz.questions.length * 100}%`;

    nextButton.hidden = false;
    nextButton.focus();
}

nextButton.addEventListener("click", () => {
    if (!locked) return;

    index++;
    if (index < currentQuiz.questions.length) {
        renderQuestion();
    } else {
        showResult();
    }
});

function showResult() {
    showScreen(result);
    const content = $("result-content");
    content.replaceChildren();

    if (currentQuiz.mode === "personality") {
        const resultIndex = selected[0] * 3 + selected[1];
        const imageName = currentQuiz.results[resultIndex] + ".png";
        const character = characters.find(item => item.image === imageName);

        if (!character) {
            content.appendChild(make("p", "",
                `Не найден персонаж с изображением ${imageName}. Проверь data/characters.js.`));
            return;
        }

        content.appendChild(make("p", "quiz-result-lead",
            "По твоим ответам тебе ближе всего:"));

        const card = make("article", "character-card quiz-character");
        const picture = make("div", "character-picture");
        const img = document.createElement("img");
        img.src = "images/characters/" + character.image;
        img.alt = character.name;
        picture.appendChild(img);

        const body = make("div", "character-content");
        const types = {
            peaceful: "Мирный",
            neutral: "Нейтральный",
            hostile: "Враждебный"
        };

        const tag = make("span", "character-type " + character.type,
            types[character.type] || character.type);
        body.appendChild(tag);

        if (character.boss) {
            body.appendChild(make("span", "character-boss", "★ БОСС"));
        }

        body.append(
            make("h2", "", character.name),
            make("p", "", character.description),
            make("p", "character-location", "Место обитания: " + character.location)
        );

        card.append(picture, body);
        content.appendChild(card);

        const link = make("a", "quiz-link", "Перейти в каталог персонажей →");
        link.href = "characters.html";
        content.appendChild(link);
    } else {
        const total = currentQuiz.questions.length;
        const percent = Math.round(score / total * 100);
        const rank = percent === 100 ? "Мастер Minecraft!"
            : percent >= 75 ? "Опытный игрок!"
            : percent >= 50 ? "Хороший результат!"
            : "Есть куда расти!";

        content.append(
            make("h3", "quiz-result-lead", rank),
            make("p", "quiz-score", `${score} / ${total} — ${percent}%`)
        );

        const review = make("div", "quiz-review");
        review.appendChild(make("h3", "", "Разбор ответов"));

        currentQuiz.questions.forEach((question, i) => {
            const item = make("div", "quiz-review-item");
            const correct = selected[i] === question.correct;
            item.append(
                make("strong", "", `${i + 1}. ${question.question}`),
                make("p", correct ? "quiz-good" : "quiz-bad",
                    `Твой ответ: ${question.answers[selected[i]]}`),
                make("p", "", `Правильный ответ: ${question.answers[question.correct]}`),
                make("p", "quiz-muted", question.explanation)
            );
            review.appendChild(item);
        });
        content.appendChild(review);
    }
}

function goToMenu() {
    currentQuiz = null;
    showScreen(menu);
}

$("back-menu").addEventListener("click", goToMenu);
$("result-menu").addEventListener("click", goToMenu);
$("quiz-retry").addEventListener("click", () => {
    if (currentQuiz) startQuiz(currentQuiz);
});

renderMenu();
showScreen(menu);
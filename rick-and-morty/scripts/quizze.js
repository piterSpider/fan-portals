
const quizList = document.getElementById("quizList");
const quizArea = document.getElementById("quizArea");
const hero = document.getElementById("hero");

const quizTitle = document.getElementById("quizTitle");
const questionText = document.getElementById("questionText");
const answersContainer = document.getElementById("answers");
const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");
const feedback = document.getElementById("feedback");
const nextButton = document.getElementById("nextButton");

const quizContent = document.getElementById("quizContent");
const resultArea = document.getElementById("resultArea");
const exitButton = document.getElementById("exitButton");

let currentQuiz = null;
let currentQuizType = "";
let currentQuestion = 0;
let correctAnswers = 0;
let answered = false;

let personalityScores = {};

// ======================================
// ЗАПУСК КВИЗА
// ======================================

document.querySelectorAll(".start-button").forEach(button => {

    button.addEventListener("click", () => {

        startQuiz(button.dataset.quiz);

    });

});

function startQuiz(type) {

    currentQuizType = type;
    currentQuiz = quizzes[type];

    currentQuestion = 0;
    correctAnswers = 0;
    answered = false;

    personalityScores = {};

    quizTitle.textContent = currentQuiz.title;

    quizList.style.display = "none";
    hero.style.display = "none";
    quizArea.style.display = "block";

    quizContent.style.display = "block";
    resultArea.style.display = "none";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    showQuestion();
}


// ======================================
// ПОКАЗ ВОПРОСА
// ======================================

function showQuestion() {

    answered = false;

    const question = currentQuiz.questions[currentQuestion];

    questionText.textContent = question.question;

    progressText.textContent =
        `Вопрос ${currentQuestion + 1} из ${currentQuiz.questions.length}`;

    const progress =
        (currentQuestion / currentQuiz.questions.length) * 100;

    progressBar.style.width = progress + "%";

    answersContainer.innerHTML = "";
    feedback.style.display = "none";
    nextButton.style.display = "none";

    question.answers.forEach((answer, index) => {

        const button = document.createElement("button");

        button.className = "answer-button";

        // В тесте на знание ответы являются строками.
        // В тесте на персонажа ответы являются объектами.
        button.textContent =
            typeof answer === "string" ? answer : answer.text;

        button.addEventListener("click", () => {

            if (answered) return;

            if (currentQuizType === "universe") {
                checkUniverseAnswer(index);
            } else {
                checkPersonalityAnswer(index);
            }

        });

        answersContainer.appendChild(button);

    });
}


// ======================================
// ПРОВЕРКА ТЕСТА НА ЗНАНИЕ ВСЕЛЕННОЙ
// ======================================

function checkUniverseAnswer(selectedIndex) {

    answered = true;

    const question = currentQuiz.questions[currentQuestion];

    const buttons =
        answersContainer.querySelectorAll(".answer-button");

    const isCorrect = selectedIndex === question.correct;

    if (isCorrect) {
        correctAnswers++;
    }

    buttons.forEach((button, index) => {

        button.disabled = true;

        if (index === question.correct) {
            button.classList.add("correct");
        }

        if (index === selectedIndex && !isCorrect) {
            button.classList.add("wrong");
        }

    });

    feedback.textContent =
        (isCorrect ? "✓ Правильно! " : "✗ Неправильно. ") +
        question.explanation;

    feedback.style.display = "block";

    nextButton.style.display = "block";

    if (currentQuestion === currentQuiz.questions.length - 1) {
        nextButton.textContent = "Посмотреть результат";
    } else {
        nextButton.textContent = "Следующий вопрос →";
    }
}


// ======================================
// ПРОВЕРКА ТЕСТА НА ПЕРСОНАЖА
// ======================================

function checkPersonalityAnswer(selectedIndex) {

    answered = true;

    const question = currentQuiz.questions[currentQuestion];

    const selectedAnswer = question.answers[selectedIndex];

    // Начисляем баллы персонажам
    Object.entries(selectedAnswer.scores).forEach(([name, points]) => {

        if (!personalityScores[name]) {
            personalityScores[name] = 0;
        }

        personalityScores[name] += points;

    });

    const buttons =
        answersContainer.querySelectorAll(".answer-button");

    buttons.forEach((button, index) => {

        button.disabled = true;

        if (index === selectedIndex) {
            button.classList.add("selected");
        }

    });

    feedback.textContent =
        "Ответ принят! Продолжаем путешествие по мультивселенной.";

    feedback.style.display = "block";

    nextButton.style.display = "block";

    if (currentQuestion === currentQuiz.questions.length - 1) {
        nextButton.textContent = "Узнать своего персонажа";
    } else {
        nextButton.textContent = "Следующий вопрос →";
    }
}


// ======================================
// СЛЕДУЮЩИЙ ВОПРОС
// ======================================

nextButton.addEventListener("click", () => {

    currentQuestion++;

    if (currentQuestion < currentQuiz.questions.length) {

        showQuestion();

    } else {

        if (currentQuizType === "universe") {
            showUniverseResult();
        } else {
            showPersonalityResult();
        }

    }

});


// ======================================
// РЕЗУЛЬТАТ ТЕСТА НА ЗНАНИЕ
// ======================================

function showUniverseResult() {

    quizContent.style.display = "none";
    resultArea.style.display = "block";

    progressBar.style.width = "100%";

    let message = "";

    if (correctAnswers === 8) {
        message = "НЕВЕРОЯТНО! Ты настоящий эксперт мультивселенной!";
    } else if (correctAnswers >= 6) {
        message = "Отличный результат! Ты хорошо знаешь Рика и Морти.";
    } else if (correctAnswers >= 4) {
        message = "Неплохо! Но тебе ещё предстоит изучить мультивселенную.";
    } else {
        message = "Похоже, тебе пора отправиться на просмотр мультсериала!";
    }

    const heading = document.createElement("h2");
    heading.textContent = "Тест завершён!";

    const score = document.createElement("div");
    score.className = "result-score";
    score.textContent = `${correctAnswers} / ${currentQuiz.questions.length}`;

    const description = document.createElement("p");
    description.className = "result-description";
    description.textContent = message;

    resultArea.innerHTML = "";

    const result = document.createElement("div");
    result.className = "result";

    result.append(heading, score, description);

    result.appendChild(createResultButtons());

    resultArea.appendChild(result);
}


// ======================================
// РЕЗУЛЬТАТ ТЕСТА НА ПЕРСОНАЖА
// ======================================

function showPersonalityResult() {

    quizContent.style.display = "none";
    resultArea.style.display = "block";

    progressBar.style.width = "100%";

    // Находим персонажа с максимальным количеством баллов
    const maxScore = Math.max(
        ...Object.values(personalityScores)
    );

    const winners = Object.keys(personalityScores).filter(name => {
        return personalityScores[name] === maxScore;
    });

    // Если несколько персонажей набрали одинаковое количество,
    // выбираем одного из них случайным образом.
    const winnerName =
        winners[Math.floor(Math.random() * winners.length)];

    // Ищем настоящую карточку персонажа
    // в общем каталоге со страницы characters.html
    const character = characters.find(person => {
        return person.name === winnerName;
    });

    resultArea.innerHTML = "";

    const result = document.createElement("div");
    result.className = "result";

    const heading = document.createElement("h2");
    heading.textContent = "Твой результат!";

    const description = document.createElement("p");
    description.className = "result-description";
    description.textContent =
        "По твоим ответам мы определили, на кого из персонажей ты больше всего похож!";

    result.append(heading, description);

    if (character) {

        const card = document.createElement("div");
        card.className = "result-character";

        const image = document.createElement("img");

        image.src = `images/characters/${character.image}`;
        image.alt = character.name;

        image.onerror = function () {
            this.alt = "Изображение персонажа не найдено";
        };

        const info = document.createElement("div");
        info.className = "result-character-info";

        const name = document.createElement("h3");
        name.textContent = character.name;

        const bio = document.createElement("p");
        bio.textContent = character.description;

        info.append(name, bio);
        card.append(image, info);

        result.appendChild(card);

    } else {

        const error = document.createElement("p");
        error.className = "result-description";
        error.textContent =
            "Не удалось найти карточку персонажа. Проверь каталог characters.js.";

        result.appendChild(error);

    }

    const buttons = createResultButtons();

    result.appendChild(buttons);

    resultArea.appendChild(result);
}


// ======================================
// КНОПКИ РЕЗУЛЬТАТА
// ======================================

function createResultButtons() {

    const container = document.createElement("div");
    container.className = "result-buttons";

    const retry = document.createElement("button");
    retry.className = "retry-button";
    retry.textContent = "Пройти ещё раз";

    retry.addEventListener("click", () => {
        startQuiz(currentQuizType);
    });

    const menu = document.createElement("button");
    menu.className = "menu-button";
    menu.textContent = "К списку квизов";

    menu.addEventListener("click", showQuizMenu);

    container.append(retry, menu);

    return container;
}


// ======================================
// ВОЗВРАТ К СПИСКУ КВИЗОВ
// ======================================

function showQuizMenu() {

    quizArea.style.display = "none";
    quizList.style.display = "grid";
    hero.style.display = "block";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// ======================================
// ВЫХОД ИЗ ТЕСТА
// ======================================

exitButton.addEventListener("click", () => {

    showQuizMenu();

});

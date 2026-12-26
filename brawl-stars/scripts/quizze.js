
/* ==========================================
   BRAWL STARS FAN PORTAL
   ЛОГИКА СИСТЕМЫ КВИЗОВ
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // ПОЛУЧЕНИЕ ДАННЫХ
    // ======================================

    const quizzes = window.QUIZ_DATA || {};
    const brawlers = window.BRAWLERS || [];


    // ======================================
    // ЭЛЕМЕНТЫ СТРАНИЦЫ
    // ======================================

    const selectionSection = document.getElementById("quizSelection");
    const playSection = document.getElementById("quizPlay");
    const resultSection = document.getElementById("quizResult");

    const quizCategory = document.getElementById("quizCategory");
    const quizTitle = document.getElementById("quizTitle");

    const quizProgress = document.getElementById("quizProgress");
    const quizProgressFill = document.getElementById("quizProgressFill");

    const quizProgressText = document.getElementById("quizProgressText");
    const quizProgressPercent = document.getElementById("quizProgressPercent");

    const questionNumber = document.getElementById("questionNumber");
    const questionText = document.getElementById("questionText");

    const quizAnswers = document.getElementById("quizAnswers");
    const quizFeedback = document.getElementById("quizFeedback");

    const quizScore = document.getElementById("quizScore");
    const nextButton = document.getElementById("nextQuestion");
    const exitButton = document.getElementById("exitQuiz");

    const resultIcon = document.getElementById("resultIcon");
    const resultEyebrow = document.getElementById("resultEyebrow");
    const resultTitle = document.getElementById("resultTitle");
    const resultContent = document.getElementById("resultContent");

    const retryButton = document.getElementById("retryQuiz");
    const backButton = document.getElementById("backToQuizzes");


    // ======================================
    // СОСТОЯНИЕ КВИЗА
    // ======================================

    let currentQuiz = null;
    let currentQuizKey = null;

    let currentQuestionIndex = 0;

    let score = 0;

    let selectedAnswerIndex = null;

    // Ответы пользователя в тесте на персонажа
    let personalityAnswers = [];


    // ======================================
    // ПРОВЕРКА
    // ======================================

    if (
        !selectionSection ||
        !playSection ||
        !resultSection ||
        !quizAnswers ||
        !nextButton
    ) {
        console.error("Ошибка: не найдены элементы страницы квизов.");
        return;
    }

    if (!Object.keys(quizzes).length) {
        console.error("Ошибка: база данных квизов не загружена.");
        return;
    }


    // ======================================
    // ЗАЩИТА ТЕКСТА
    // ======================================

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, character => {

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
    // ПЕРЕКЛЮЧЕНИЕ СТРАНИЦ
    // ======================================

    function showQuizSelection() {

        selectionSection.hidden = false;
        playSection.hidden = true;
        resultSection.hidden = true;

        document.body.classList.remove("quiz-running");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    // ======================================
    // ЗАПУСК КВИЗА
    // ======================================

    function startQuiz(quizKey) {

        const quiz = quizzes[quizKey];

        if (!quiz || !Array.isArray(quiz.questions) || !quiz.questions.length) {
            console.error("Квиз не найден или в нём нет вопросов:", quizKey);
            return;
        }

        if (
            quiz.type === "personality" &&
            (!Array.isArray(brawlers) || brawlers.length === 0)
        ) {
            console.error("Не загружена база персонажей из data/characters.js");
            return;
        }

        currentQuiz = quiz;
        currentQuizKey = quizKey;

        currentQuestionIndex = 0;
        score = 0;

        selectedAnswerIndex = null;
        personalityAnswers = [];

        selectionSection.hidden = true;
        resultSection.hidden = true;
        playSection.hidden = false;

        quizCategory.textContent = quiz.category;
        quizTitle.textContent = quiz.title;

        document.body.classList.add("quiz-running");

        renderQuestion();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    // ======================================
    // ОТРИСОВКА ВОПРОСА
    // ======================================

    function renderQuestion() {

        const question = currentQuiz.questions[currentQuestionIndex];

        if (!question) {
            finishQuiz();
            return;
        }

        selectedAnswerIndex = null;

        quizAnswers.replaceChildren();

        quizFeedback.hidden = true;
        quizFeedback.className = "quiz-feedback";
        quizFeedback.replaceChildren();

        nextButton.disabled = true;

        const total = currentQuiz.questions.length;
        const current = currentQuestionIndex + 1;

        // Прогресс
        const percent = Math.round((current / total) * 100);

        quizProgressText.textContent =
            `Вопрос ${current} из ${total}`;

        quizProgressPercent.textContent =
            `${percent}%`;

        quizProgressFill.style.width =
            `${percent}%`;

        quizProgress.setAttribute(
            "aria-valuenow",
            String(percent)
        );

        // Номер вопроса
        questionNumber.textContent =
            `ВОПРОС №${current}`;

        // Текст вопроса
        questionText.textContent =
            question.question;

        // Информация внизу
        if (currentQuiz.type === "knowledge") {

            quizScore.textContent =
                `ТВОИ ОЧКИ: ${score}`;

        } else {

            quizScore.textContent =
                "ВЫБЕРИ ОДИН ВАРИАНТ";

        }

        // Текст кнопки
        if (current === total) {

            nextButton.textContent =
                currentQuiz.type === "personality"
                    ? "УЗНАТЬ РЕЗУЛЬТАТ →"
                    : "ПОСМОТРЕТЬ РЕЗУЛЬТАТ →";

        } else {

            nextButton.textContent = "СЛЕДУЮЩИЙ ВОПРОС →";

        }

        // Создаём варианты
        question.options.forEach((option, index) => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "quiz-answer";

            const letter = document.createElement("span");
            letter.className = "quiz-answer-letter";

            letter.textContent = String.fromCharCode(65 + index);

            const text = document.createElement("span");
            text.className = "quiz-answer-text";

            text.textContent =
                currentQuiz.type === "knowledge"
                    ? option
                    : option.text;

            button.appendChild(letter);
            button.appendChild(text);

            button.addEventListener("click", () => {

                selectAnswer(index, button);

            });

            quizAnswers.appendChild(button);

        });

    }


    // ======================================
    // ВЫБОР ОТВЕТА
    // ======================================

    function selectAnswer(index, selectedButton) {

        if (selectedAnswerIndex !== null) {
            return;
        }

        selectedAnswerIndex = index;

        const question =
            currentQuiz.questions[currentQuestionIndex];

        const allButtons =
            quizAnswers.querySelectorAll(".quiz-answer");


        // ----------------------------------
        // КВИЗ НА ЗНАНИЕ ВСЕЛЕННОЙ
        // ----------------------------------

        if (currentQuiz.type === "knowledge") {

            const correct =
                index === question.correctIndex;

            if (correct) {
                score++;
            }

            // Блокируем остальные варианты
            allButtons.forEach(button => {

                button.disabled = true;

            });

            // Отмечаем выбранный ответ
            selectedButton.classList.add(
                correct ? "answer-correct" : "answer-incorrect"
            );

            // Показываем правильный вариант
            if (!correct) {

                allButtons[
                    question.correctIndex
                ].classList.add("answer-correct");

            }

            // Показываем объяснение
            showFeedback(
                correct,
                question.explanation
            );

            quizScore.textContent =
                `ТВОИ ОЧКИ: ${score}`;

        }


        // ----------------------------------
        // КВИЗ НА ПЕРСОНАЖА
        // ----------------------------------

        else if (currentQuiz.type === "personality") {

            const answer = question.options[index];

            // Сохраняем выбранного персонажа
            personalityAnswers.push(answer.characterId);

            // Блокируем остальные варианты
            allButtons.forEach(button => {

                button.disabled = true;

            });

            selectedButton.classList.add("answer-selected");

            showPersonalityFeedback();

        }

        nextButton.disabled = false;

    }


    // ======================================
    // ОБЪЯСНЕНИЕ ПРАВИЛЬНОГО ОТВЕТА
    // ======================================

    function showFeedback(correct, explanation) {

        quizFeedback.hidden = false;

        quizFeedback.className =
            correct
                ? "quiz-feedback feedback-correct"
                : "quiz-feedback feedback-incorrect";

        const heading = document.createElement("strong");

        heading.textContent =
            correct
                ? "✓ ПРАВИЛЬНО!"
                : "✕ НЕПРАВИЛЬНО!";

        const text = document.createElement("p");

        text.textContent = explanation;

        quizFeedback.replaceChildren(heading, text);

    }


    // ======================================
    // ОБЪЯСНЕНИЕ ТЕСТА НА ПЕРСОНАЖА
    // ======================================

    function showPersonalityFeedback() {

        quizFeedback.hidden = false;

        quizFeedback.className =
            "quiz-feedback feedback-personality";

        const heading = document.createElement("strong");

        heading.textContent = "✓ ОТВЕТ СОХРАНЁН";

        const text = document.createElement("p");

        text.textContent =
            "Отлично! Продолжай отвечать. В конце мы подберём тебе бойца.";

        quizFeedback.replaceChildren(heading, text);

    }


    // ======================================
    // СЛЕДУЮЩИЙ ВОПРОС
    // ======================================

    function nextQuestion() {

        if (selectedAnswerIndex === null) {
            return;
        }

        if (
            currentQuestionIndex >=
            currentQuiz.questions.length - 1
        ) {

            finishQuiz();

            return;

        }

        currentQuestionIndex++;

        renderQuestion();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    // ======================================
    // ЗАВЕРШЕНИЕ КВИЗА
    // ======================================

    function finishQuiz() {

        playSection.hidden = true;
        resultSection.hidden = false;

        document.body.classList.remove("quiz-running");

        if (currentQuiz.type === "knowledge") {

            showKnowledgeResult();

        } else if (currentQuiz.type === "personality") {

            showPersonalityResult();

        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    // ======================================
    // РЕЗУЛЬТАТ: ЗНАТОК ВСЕЛЕННОЙ
    // ======================================

    function showKnowledgeResult() {

        const total = currentQuiz.questions.length;

        const percentage =
            Math.round((score / total) * 100);

        resultIcon.textContent = "🏆";

        resultEyebrow.textContent =
            "ТЕСТ НА ЗНАНИЯ ЗАВЕРШЁН";

        resultTitle.textContent =
            `${score} ИЗ ${total} ПРАВИЛЬНЫХ ОТВЕТОВ`;

        let grade;
        let description;

        if (percentage === 100) {

            grade = "ЛЕГЕНДАРНЫЙ ЗНАТОК!";

            description =
                "Невероятно! Ты отлично знаешь Brawl Stars. Похоже, ты настоящий эксперт этой вселенной!";

        } else if (percentage >= 80) {

            grade = "НАСТОЯЩИЙ ЭКСПЕРТ!";

            description =
                "Отличный результат! Ты прекрасно ориентируешься в персонажах и игровом мире.";

        } else if (percentage >= 60) {

            grade = "ОПЫТНЫЙ ИГРОК!";

            description =
                "Ты хорошо знаешь Brawl Stars, но ещё есть интересные вещи, которые можно изучить.";

        } else if (percentage >= 40) {

            grade = "НЕПЛОХОЕ НАЧАЛО!";

            description =
                "Ты уже знаком с игровой вселенной. Продолжай изучать персонажей и игровые режимы!";

        } else {

            grade = "ВРЕМЯ ИЗУЧАТЬ BRAWL STARS!";

            description =
                "Не расстраивайся! Теперь у тебя есть отличный повод познакомиться с бойцами поближе.";

        }

        resultContent.innerHTML = `

            <div class="knowledge-result">

                <div class="knowledge-score-circle">

                    <strong>${percentage}%</strong>

                    <span>РЕЗУЛЬТАТ</span>

                </div>

                <h3>${escapeHTML(grade)}</h3>

                <p>${escapeHTML(description)}</p>

                <div class="knowledge-result-details">

                    <div>
                        <strong>${score}</strong>
                        <span>Правильных ответов</span>
                    </div>

                    <div>
                        <strong>${total - score}</strong>
                        <span>Ошибок</span>
                    </div>

                    <div>
                        <strong>${total}</strong>
                        <span>Всего вопросов</span>
                    </div>

                </div>

            </div>

        `;

    }


    // ======================================
    // РАСЧЁТ ПЕРСОНАЖА
    // ======================================

    function calculateCharacter() {

        const characterScores = {};

        // Начисляем баллы каждому бойцу
        personalityAnswers.forEach(characterId => {

            characterScores[characterId] =
                (characterScores[characterId] || 0) + 1;

        });

        // Находим максимальное количество баллов
        const maxScore = Math.max(
            ...Object.values(characterScores)
        );

        // Все персонажи с максимальным результатом
        const winners = brawlers.filter(character => {

            return characterScores[character.id] === maxScore;

        });

        // При равенстве баллов выбираем персонажа
        // из последнего ответа, если он входит в лидеры.
        const lastAnswer =
            personalityAnswers[personalityAnswers.length - 1];

        const winner =
            winners.find(character => character.id === lastAnswer) ||
            winners[0];

        return winner || null;

    }


    // ======================================
    // РЕЗУЛЬТАТ: КТО ТЫ ИЗ БОЙЦОВ
    // ======================================

    function showPersonalityResult() {

        const winner = calculateCharacter();

        resultIcon.textContent = "👑";

        resultEyebrow.textContent =
            "МЫ ПОДОБРАЛИ ТВОЕГО БОЙЦА!";

        if (!winner) {

            resultTitle.textContent =
                "РЕЗУЛЬТАТ НЕ НАЙДЕН";

            resultContent.textContent =
                "Не удалось определить персонажа. Проверь базу данных.";

            return;

        }

        resultTitle.textContent =
            `ТЫ — ${winner.name.toLocaleUpperCase("ru")}!`;

        // Используем данные из существующего
        // data/characters.js

        resultContent.innerHTML = `

            <div class="personality-result-card">

                <div class="personality-result-image">

                    <img
                        src="images/characteres/${escapeHTML(winner.image)}"
                        alt="${escapeHTML(winner.name)}"
                        id="resultCharacterImage"
                    >

                    <div
                        class="personality-image-fallback"
                        id="resultImageFallback"
                        hidden
                    >
                        ★
                    </div>

                </div>

                <div class="personality-result-info">

                    <span class="brawler-role">
                        ${escapeHTML(winner.roleLabel)}
                    </span>

                    <h3>${escapeHTML(winner.name)}</h3>

                    <span class="brawler-english-name">
                        ${escapeHTML(winner.englishName)}
                    </span>

                    <div class="personality-match">

                        <span>ТВОЙ ПЕРСОНАЖ</span>

                        <strong>100% СОВПАДЕНИЕ</strong>

                    </div>

                    <h4>О персонаже</h4>

                    <p>${escapeHTML(winner.description)}</p>

                    <h4>Основная атака</h4>

                    <p>${escapeHTML(winner.attack)}</p>

                    <h4>Суперспособность</h4>

                    <p>${escapeHTML(winner.super)}</p>

                    <a
                        href="characters.html"
                        class="button button-yellow character-result-link"
                    >
                        ОТКРЫТЬ КАТАЛОГ БОЙЦОВ →
                    </a>

                </div>

            </div>

        `;

        // Обработка отсутствующего изображения
        const resultImage =
            document.getElementById("resultCharacterImage");

        const fallback =
            document.getElementById("resultImageFallback");

        resultImage.addEventListener("error", () => {

            resultImage.hidden = true;
            fallback.hidden = false;

        }, { once: true });

    }


    // ======================================
    // ПОВТОРНОЕ ПРОХОЖДЕНИЕ
    // ======================================

    retryButton.addEventListener("click", () => {

        if (currentQuizKey) {
            startQuiz(currentQuizKey);
        }

    });


    // ======================================
    // ВОЗВРАТ К ВЫБОРУ КВИЗОВ
    // ======================================

    backButton.addEventListener("click", showQuizSelection);

    exitButton.addEventListener("click", showQuizSelection);


    // ======================================
    // КНОПКА СЛЕДУЮЩЕГО ВОПРОСА
    // ======================================

    nextButton.addEventListener("click", nextQuestion);


    // ======================================
    // ЗАПУСК КВИЗОВ
    // ======================================

    document.querySelectorAll("[data-start-quiz]").forEach(button => {

        button.addEventListener("click", () => {

            const quizKey =
                button.dataset.startQuiz;

            startQuiz(quizKey);

        });

    });


    // ======================================
    // ГОТОВО
    // ======================================

    showQuizSelection();

    console.log("Brawl Stars: система квизов загружена!");

});

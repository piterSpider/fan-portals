
// ==========================================
// ЛОГИКА КВИЗОВ ROOMS
// ==========================================

let currentQuiz = null;
let currentQuizId = null;

let currentQuestionIndex = 0;
let correctAnswers = 0;

let questionAnswered = false;


// ==========================================
// ПОЛУЧЕНИЕ ЭЛЕМЕНТОВ СТРАНИЦЫ
// ==========================================

const quizSelection = document.getElementById("quiz-selection");

const quizGame = document.getElementById("quiz-game");

const quizResult = document.getElementById("quiz-result");

const quizName = document.getElementById("quiz-name");

const questionCounter = document.getElementById("question-counter");

const questionProgressPercent = document.getElementById("question-progress-percent");

const quizProgressFill = document.getElementById("quiz-progress-fill");

const questionText = document.getElementById("question-text");

const quizAnswers = document.getElementById("quiz-answers");

const answerFeedback = document.getElementById("answer-feedback");

const quizNextButton = document.getElementById("quiz-next-button");


// ==========================================
// НАЧАЛО КВИЗА
// ==========================================

function startQuiz(quizId) {

    if (!quizzesData[quizId]) {
        return;
    }

    currentQuizId = quizId;

    currentQuiz = quizzesData[quizId];

    currentQuestionIndex = 0;

    correctAnswers = 0;

    questionAnswered = false;

    quizSelection.classList.add("hidden");

    quizResult.classList.add("hidden");

    quizGame.classList.remove("hidden");

    quizName.textContent = currentQuiz.title;

    showQuestion();

}


// ==========================================
// ОТОБРАЖЕНИЕ ВОПРОСА
// ==========================================

function showQuestion() {

    const question =
        currentQuiz.questions[currentQuestionIndex];

    const totalQuestions =
        currentQuiz.questions.length;

    questionAnswered = false;


    // Прогресс

    const progress =
        (currentQuestionIndex / totalQuestions) * 100;

    questionCounter.textContent =
        `Вопрос ${currentQuestionIndex + 1} из ${totalQuestions}`;

    questionProgressPercent.textContent =
        `${Math.round(progress)}%`;

    quizProgressFill.style.width =
        `${progress}%`;


    // Текст вопроса

    questionText.textContent = question.question;


    // Очистка предыдущих ответов

    quizAnswers.innerHTML = "";

    answerFeedback.textContent = "";

    answerFeedback.className = "answer-feedback";

    quizNextButton.classList.add("hidden");


    // Создание вариантов ответа

    question.answers.forEach((answer, index) => {

        const button = document.createElement("button");

        button.classList.add("quiz-answer");

        button.textContent = answer;

        button.addEventListener("click", () => {

            checkAnswer(index);

        });

        quizAnswers.appendChild(button);

    });

}


// ==========================================
// ПРОВЕРКА ОТВЕТА
// ==========================================

function checkAnswer(selectedIndex) {

    if (questionAnswered) {
        return;
    }

    questionAnswered = true;

    const question =
        currentQuiz.questions[currentQuestionIndex];

    const answerButtons =
        quizAnswers.querySelectorAll(".quiz-answer");


    // Отключаем повторный выбор

    answerButtons.forEach(button => {

        button.disabled = true;

    });


    // Проверяем правильность

    if (selectedIndex === question.correct) {

        correctAnswers++;

        answerButtons[selectedIndex].classList.add("correct");

        answerFeedback.textContent =
            "✓ Правильно! " + question.explanation;

        answerFeedback.classList.add("feedback-correct");

    } else {

        answerButtons[selectedIndex].classList.add("incorrect");

        answerButtons[question.correct].classList.add("correct");

        answerFeedback.textContent =
            "✗ Неправильно. " + question.explanation;

        answerFeedback.classList.add("feedback-incorrect");

    }


    // Показываем кнопку продолжения

    quizNextButton.textContent =
        currentQuestionIndex === currentQuiz.questions.length - 1
            ? "Посмотреть результат"
            : "Следующий вопрос →";

    quizNextButton.classList.remove("hidden");

}


// ==========================================
// СЛЕДУЮЩИЙ ВОПРОС
// ==========================================

function nextQuestion() {

    if (!questionAnswered) {
        return;
    }

    currentQuestionIndex++;

    if (currentQuestionIndex < currentQuiz.questions.length) {

        showQuestion();

    } else {

        showResult();

    }

}


// ==========================================
// РЕЗУЛЬТАТЫ
// ==========================================

function showResult() {

    quizGame.classList.add("hidden");

    quizResult.classList.remove("hidden");


    const total =
        currentQuiz.questions.length;

    const percentage =
        Math.round((correctAnswers / total) * 100);


    document.getElementById("result-score").textContent =
        `${correctAnswers} / ${total}`;


    const resultTitle =
        document.getElementById("result-title");

    const resultDescription =
        document.getElementById("result-description");


    if (percentage === 100) {

        resultTitle.textContent = "ИДЕАЛЬНЫЙ РЕЗУЛЬТАТ!";

        resultDescription.textContent =
            "Невероятно! Ты ответил правильно на все вопросы. Ты настоящий мастер Rooms!";

    } else if (percentage >= 75) {

        resultTitle.textContent = "ОТЛИЧНО!";

        resultDescription.textContent =
            "Ты отлично разбираешься в Rooms. До идеального результата совсем немного!";

    } else if (percentage >= 50) {

        resultTitle.textContent = "НЕПЛОХО!";

        resultDescription.textContent =
            "Ты уже кое-что знаешь о Rooms, но тебе ещё есть что изучить.";

    } else if (percentage >= 25) {

        resultTitle.textContent = "ЕСТЬ НАД ЧЕМ ПОРАБОТАТЬ";

        resultDescription.textContent =
            "Похоже, тебе стоит побольше узнать о вселенной Rooms.";

    } else {

        resultTitle.textContent = "ТЫ НЕ ГОТОВ!";

        resultDescription.textContent =
            "Похоже, Rooms пока остаётся для тебя загадкой. Попробуй ещё раз!";

    }

}


// ==========================================
// ПОВТОРНОЕ ПРОХОЖДЕНИЕ
// ==========================================

function restartQuiz() {

    if (currentQuizId) {

        startQuiz(currentQuizId);

    }

}


// ==========================================
// ВОЗВРАТ К ВЫБОРУ КВИЗОВ
// ==========================================

function backToSelection() {

    quizGame.classList.add("hidden");

    quizResult.classList.add("hidden");

    quizSelection.classList.remove("hidden");

    currentQuiz = null;

    currentQuizId = null;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

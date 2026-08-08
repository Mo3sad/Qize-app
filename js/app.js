

import { fetchQuestions } from "./api.js";
import { createCountdown } from "./timer.js";
import {
    loadingMarkup,
    errorMarkup,
    formErrorMarkup,
    questionMarkup,
    timeUpBadgeMarkup,
    resultsMarkup,
} from "./renderer.js";
import { qualifiesForLeaderboard, recordResult, readLeaderboard } from "./storage.js";
import {
    resetState,
    configureRound,
    setQuestions,
    addPoint,
    advanceQuestion,
    currentQuestion,
    progressPercent,
    accuracy,
    snapshot,
} from "./state.js";

const QUESTION_SECONDS = 30;

const dom = {
    form: document.getElementById("quizOptions"),
    playerName: document.getElementById("playerName"),
    category: document.getElementById("categoryMenu"),
    difficulty: document.getElementById("difficultyOptions"),
    totalQuestions: document.getElementById("questionsNumber"),
    startBtn: document.getElementById("startQuiz"),
    stage: document.querySelector(".questions-container"),
};

let activeCountdown = null;
let questionIsLive = false;

function validateFormInput() {
    const raw = dom.totalQuestions.value;

    if (!raw) return { ok: false, message: "Please enter the number of questions." };

    const amount = Number(raw);

    if (amount < 1) return { ok: false, message: "Number of questions must be at least 1." };
    if (amount > 50) return { ok: false, message: "Number of questions cannot exceed 50." };

    return { ok: true, message: null };
}

function flashFormError(message) {
    dom.form.querySelector(".form-error")?.remove();

    const errorNode = document.createElement("div");
    errorNode.className = "form-error";
    errorNode.innerHTML = formErrorMarkup(message);

    dom.startBtn.before(errorNode);

    setTimeout(() => {
        errorNode.classList.add("fade-out");
        setTimeout(() => errorNode.remove(), 300);
    }, 3000);
}

function showStage(html) {
    dom.stage.innerHTML = html;
}

function backToStart() {
    dom.form.classList.remove("hidden");
    dom.stage.innerHTML = "";
    questionIsLive = false;
    resetState();
}

function renderCurrentQuestion() {
    const question = currentQuestion();
    const { questionIndex, totalQuestions, score } = snapshot();

    showStage(
        questionMarkup({
            question: question.question,
            category: question.category,
            difficulty: snapshot().difficulty,
            answerChoices: question.answerChoices,
            index: questionIndex,
            total: totalQuestions,
            score,
            secondsLeft: QUESTION_SECONDS,
        })
    );

    questionIsLive = true;

    activeCountdown = createCountdown({
        seconds: QUESTION_SECONDS,
        onTick: (secondsLeft) => {
            const display = dom.stage.querySelector(".timer-value");
            if (!display) return;
            display.textContent = secondsLeft;
            if (secondsLeft <= 10) display.parentElement.classList.add("warning");
        },
        onFinish: () => settleQuestion(null),
    });

    activeCountdown.start();
}

function settleQuestion(chosenButton) {
    if (!questionIsLive) return;
    questionIsLive = false;
    activeCountdown?.stop();

    const question = currentQuestion();
    const buttons = [...dom.stage.querySelectorAll(".answer-btn")];
    const correctAnswer = question.correctAnswer.toLowerCase();

    if (chosenButton) {
        const picked = chosenButton.dataset.answer.toLowerCase();

        if (picked === correctAnswer) {
            chosenButton.classList.add("correct");
            addPoint();
        } else {
            chosenButton.classList.add("wrong");
            buttons.forEach((btn) => {
                if (btn.dataset.answer.toLowerCase() === correctAnswer) {
                    btn.classList.add("correct-reveal");
                }
            });
        }

        buttons.forEach((btn) => {
            if (btn !== chosenButton) btn.classList.add("disabled");
        });
    } else {
        // time ran out with no selection
        buttons.forEach((btn) => {
            if (btn.dataset.answer.toLowerCase() === correctAnswer) {
                btn.classList.add("correct");
            }
        });
        dom.stage.querySelector(".answers-grid")?.insertAdjacentHTML("afterend", timeUpBadgeMarkup());
    }

    setTimeout(() => {
        dom.stage.querySelector(".question-card")?.classList.add("exit");
        setTimeout(goToNextQuestionOrResults, 1000);
    }, 1500);
}

function goToNextQuestionOrResults() {
    const hasMore = advanceQuestion();

    if (hasMore) {
        renderCurrentQuestion();
        return;
    }

    const { score, totalQuestions, difficulty, playerName } = snapshot();
    const percentage = accuracy();
    const isNewRecord = qualifiesForLeaderboard(percentage);

    if (isNewRecord) {
        recordResult({ playerName, score, totalQuestions, difficulty, percentage });
    }

    showStage(
        resultsMarkup({
            score,
            total: totalQuestions,
            percentage,
            isNewRecord,
            leaderboard: readLeaderboard(),
        })
    );

    dom.stage.querySelector(".btn-restart")?.addEventListener("click", backToStart);
}

async function launchQuiz() {
    const check = validateFormInput();

    if (!check.ok) {
        flashFormError(check.message);
        return;
    }

    configureRound({
        playerName: dom.playerName.value.trim() || "Player",
        category: dom.category.value,
        difficulty: dom.difficulty.value,
        totalQuestions: Number(dom.totalQuestions.value),
    });

    dom.form.classList.add("hidden");
    showStage(loadingMarkup());

    try {
        const roundConfig = snapshot();
        const questions = await fetchQuestions(roundConfig);

        dom.stage.querySelector(".loading-overlay")?.remove();

        if (!questions.length) {
            showStage(errorMarkup("No questions were found."));
            wireRetry();
            return;
        }

        setQuestions(questions);
        renderCurrentQuestion();
    } catch (error) {
        dom.stage.querySelector(".loading-overlay")?.remove();
        showStage(errorMarkup(error.message));
        wireRetry();
    }
}

function wireRetry() {
    dom.stage.querySelector(".retry-btn")?.addEventListener("click", backToStart);
}

dom.stage.addEventListener("click", (event) => {
    const button = event.target.closest(".answer-btn");
    if (button) settleQuestion(button);
});

document.addEventListener("keydown", (event) => {
    if (!questionIsLive) return;
    if (!["1", "2", "3", "4"].includes(event.key)) return;

    const button = dom.stage.querySelectorAll(".answer-btn")[Number(event.key) - 1];
    if (button) settleQuestion(button);
});

dom.startBtn.addEventListener("click", launchQuiz);

dom.totalQuestions.addEventListener("keydown", (event) => {
    if (event.key === "Enter") launchQuiz();
});

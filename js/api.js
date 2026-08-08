/**
 * api.js
 * Everything related to talking to OpenTDB and cleaning up the
 * text it returns. This file never touches the DOM.
 */

const BASE_URL = "https://opentdb.com/api.php";

function buildUrl({ category, difficulty, totalQuestions }) {
    const params = new URLSearchParams({ amount: String(totalQuestions) });

    if (category) params.set("category", category);
    if (difficulty) params.set("difficulty", difficulty);

    return `${BASE_URL}?${params.toString()}`;
}

function stripEntities(text) {
    const parser = new DOMParser();
    const parsed = parser.parseFromString(text, "text/html");
    return parsed.documentElement.textContent;
}

function scrambleOrder(items) {
    const copy = items.slice();
    let remaining = copy.length;

    while (remaining > 0) {
        const pick = Math.floor(Math.random() * remaining);
        remaining -= 1;
        [copy[remaining], copy[pick]] = [copy[pick], copy[remaining]];
    }

    return copy;
}

function normalizeQuestion(raw) {
    const question = stripEntities(raw.question);
    const category = stripEntities(raw.category);
    const correctAnswer = stripEntities(raw.correct_answer);
    const wrongAnswers = raw.incorrect_answers.map(stripEntities);
    const answerChoices = scrambleOrder([...wrongAnswers, correctAnswer]);

    return { question, category, correctAnswer, wrongAnswers, answerChoices };
}

export async function fetchQuestions(roundConfig) {
    const response = await fetch(buildUrl(roundConfig));

    if (!response.ok) {
        throw new Error("Could not reach the trivia server.");
    }

    const payload = await response.json();

    if (payload.response_code !== 0) {
        throw new Error("Not enough questions were available for that setup.");
    }

    return payload.results.map(normalizeQuestion);
}

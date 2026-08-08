

const gameState = {
    playerName: "Player",
    category: "",
    difficulty: "",
    totalQuestions: 0,
    score: 0,
    questionIndex: 0,
    questions: [],
};

export function resetState() {
    gameState.playerName = "Player";
    gameState.category = "";
    gameState.difficulty = "";
    gameState.totalQuestions = 0;
    gameState.score = 0;
    gameState.questionIndex = 0;
    gameState.questions = [];
}

export function configureRound({ playerName, category, difficulty, totalQuestions }) {
    gameState.playerName = playerName;
    gameState.category = category;
    gameState.difficulty = difficulty;
    gameState.totalQuestions = totalQuestions;
    gameState.score = 0;
    gameState.questionIndex = 0;
    gameState.questions = [];
}

export function setQuestions(list) {
    gameState.questions = list;
}

export function addPoint() {
    gameState.score += 1;
}

export function advanceQuestion() {
    gameState.questionIndex += 1;
    return gameState.questionIndex < gameState.questions.length;
}

export function currentQuestion() {
    return gameState.questions[gameState.questionIndex] ?? null;
}

export function progressPercent() {
    if (!gameState.totalQuestions) return 0;
    return Math.round(((gameState.questionIndex + 1) / gameState.totalQuestions) * 100);
}

export function accuracy() {
    if (!gameState.totalQuestions) return 0;
    return Math.round((gameState.score / gameState.totalQuestions) * 100);
}

export function snapshot() {
    return { ...gameState };
}

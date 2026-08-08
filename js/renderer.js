
function escapeHtml(value) {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
    return String(value).replace(/[&<>"']/g, (char) => map[char]);
}

export function loadingMarkup() {
    return `
        <div class="loading-overlay">
            <div class="loading-spinner"></div>
            <p class="loading-text">Loading Questions...</p>
        </div>
    `;
}

export function errorMarkup(message) {
    return `
        <div class="game-card error-card">
            <div class="error-icon">
                <i class="fa-solid fa-triangle-exclamation"></i>
            </div>
            <h3 class="error-title">Oops! Something went wrong</h3>
            <p class="error-message">${escapeHtml(message)}</p>
            <button class="btn-play retry-btn">
                <i class="fa-solid fa-rotate-right"></i>
                Try Again
            </button>
        </div>
    `;
}

export function formErrorMarkup(message) {
    return `<i class="fa-solid fa-circle-exclamation"></i> ${escapeHtml(message)}`;
}

export function questionMarkup({ question, category, difficulty, answerChoices, index, total, score, secondsLeft }) {
    const progress = Math.round(((index + 1) / total) * 100);

    const choiceButtons = answerChoices
        .map(
            (answer, position) => `
        <button class="answer-btn" data-answer="${escapeHtml(answer)}">
            <span class="answer-key">${position + 1}</span>
            <span class="answer-text">${escapeHtml(answer)}</span>
        </button>
    `
        )
        .join("");

    return `
        <div class="game-card question-card">

            <div class="xp-bar-container">
                <div class="xp-bar-header">
                    <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
                    <span class="xp-value">Question ${index + 1}/${total}</span>
                </div>
                <div class="xp-bar">
                    <div class="xp-bar-fill" style="width: ${progress}%"></div>
                </div>
            </div>

            <div class="stats-row">
                <div class="stat-badge category">
                    <i class="fa-solid fa-bookmark"></i>
                    <span>${escapeHtml(category)}</span>
                </div>
                <div class="stat-badge difficulty ${difficulty}">
                    <i class="fa-solid fa-face-smile"></i>
                    <span>${difficulty}</span>
                </div>
                <div class="stat-badge timer">
                    <i class="fa-solid fa-stopwatch"></i>
                    <span class="timer-value">${secondsLeft}</span>s
                </div>
                <div class="stat-badge counter">
                    <i class="fa-solid fa-gamepad"></i>
                    <span>${index + 1}/${total}</span>
                </div>
            </div>

            <h2 class="question-text">${escapeHtml(question)}</h2>

            <div class="answers-grid">
                ${choiceButtons}
            </div>

            <p class="keyboard-hint">
                <i class="fa-regular fa-keyboard"></i> Press 1-4 to select
            </p>

            <div class="score-panel">
                <div class="score-item">
                    <div class="score-item-label">Score</div>
                    <div class="score-item-value">${score}</div>
                </div>
            </div>

        </div>
    `;
}

export function timeUpBadgeMarkup() {
    return `<div class="time-up-message"><i class="fa-solid fa-clock"></i> TIME'S UP!</div>`;
}

function leaderboardRow(entry, rank) {
    let rankClass = "";
    if (rank === 0) rankClass = "gold";
    else if (rank === 1) rankClass = "silver";
    else if (rank === 2) rankClass = "bronze";

    return `
        <li class="leaderboard-item ${rankClass}">
            <span class="leaderboard-rank">#${rank + 1}</span>
            <span class="leaderboard-name">${escapeHtml(entry.name)}</span>
            <span class="leaderboard-score">${entry.percentage}%</span>
        </li>
    `;
}

export function resultsMarkup({ score, total, percentage, isNewRecord, leaderboard }) {
    const rows = leaderboard.map(leaderboardRow).join("");

    return `
        <div class="game-card results-card">
            <h2 class="results-title">Quiz Complete!</h2>

            <p class="results-score-display">${score}/${total}</p>
            <p class="results-percentage">${percentage}% Accuracy</p>

            ${isNewRecord ? `
                <div class="new-record-badge">
                    <i class="fa-solid fa-star"></i> New High Score!
                </div>
            ` : ""}

            <div class="leaderboard">
                <h4 class="leaderboard-title">
                    <i class="fa-solid fa-trophy"></i> Leaderboard
                </h4>
                <ul class="leaderboard-list">
                    ${rows}
                </ul>
            </div>

            <div class="action-buttons">
                <button class="btn-restart">
                    <i class="fa-solid fa-rotate-right"></i>
                    Play Again
                </button>
            </div>
        </div>
    `;
}

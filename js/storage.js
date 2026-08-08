

const STORAGE_KEY = "triviaLeaderboard";
const MAX_ENTRIES = 10;

export function readLeaderboard() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export function qualifiesForLeaderboard(percentage) {
    const board = readLeaderboard();

    if (board.length < MAX_ENTRIES) return true;

    const worst = board[board.length - 1];
    return percentage > worst.percentage;
}

export function recordResult({ playerName, score, totalQuestions, difficulty, percentage }) {
    const board = readLeaderboard();

    board.push({
        name: playerName,
        score,
        total: totalQuestions,
        percentage,
        difficulty,
        date: new Date().toISOString(),
    });

    board.sort((a, b) => b.percentage - a.percentage);
    board.length = Math.min(board.length, MAX_ENTRIES);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(board));

    return board;
}

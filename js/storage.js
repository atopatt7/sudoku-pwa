(function () {
  const GAME_KEY = 'sudoku_current_game_v1';
  const BEST_KEY = 'sudoku_best_times_v1';

  function saveGame(state) {
    try {
      const data = {
        puzzle: state.puzzle,
        solution: state.solution,
        given: state.given,
        values: state.values,
        notes: state.notes,
        difficulty: state.difficulty,
        hintsRemaining: state.hintsRemaining,
        elapsedSeconds: state.elapsedSeconds
      };
      localStorage.setItem(GAME_KEY, JSON.stringify(data));
    } catch (e) {
      // localStorage unavailable (private mode / quota) - progress simply won't persist
    }
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(GAME_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function clearGame() {
    try {
      localStorage.removeItem(GAME_KEY);
    } catch (e) {
      // ignore
    }
  }

  function getBestTimes() {
    try {
      const raw = localStorage.getItem(BEST_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveBestTime(difficulty, seconds) {
    const best = getBestTimes();
    if (!best[difficulty] || seconds < best[difficulty]) {
      best[difficulty] = seconds;
      try {
        localStorage.setItem(BEST_KEY, JSON.stringify(best));
      } catch (e) {
        // ignore
      }
      return true;
    }
    return false;
  }

  window.SudokuStorage = { saveGame, loadGame, clearGame, getBestTimes, saveBestTime };
})();

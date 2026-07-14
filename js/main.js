(function () {
  const DIFFICULTY_LABELS = { easy: '簡單', medium: '中等', hard: '困難', expert: '專家' };
  const DEFAULT_HINTS = 3;

  let state = null;
  let timerInterval = null;

  const boardEl = document.getElementById('board');
  const numberPadEl = document.getElementById('numberPad');
  const timerEl = document.getElementById('timer');
  const difficultyTextEl = document.getElementById('difficultyText');
  const difficultyBtn = document.getElementById('difficultyBtn');
  const undoBtn = document.getElementById('undoBtn');
  const noteBtn = document.getElementById('noteBtn');
  const hintBtn = document.getElementById('hintBtn');
  const hintCountEl = document.getElementById('hintCount');
  const eraserBtn = document.getElementById('eraserBtn');
  const resetBtn = document.getElementById('resetBtn');
  const difficultyModal = document.getElementById('difficultyModal');
  const cancelDifficultyBtn = document.getElementById('cancelDifficultyBtn');
  const winModal = document.getElementById('winModal');
  const winTimeEl = document.getElementById('winTime');
  const winBestEl = document.getElementById('winBest');
  const newGameBtn = document.getElementById('newGameBtn');
  const resetModal = document.getElementById('resetModal');
  const confirmResetBtn = document.getElementById('confirmResetBtn');
  const cancelResetBtn = document.getElementById('cancelResetBtn');

  function isBoardComplete(values, solution) {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (values[r][c] !== solution[r][c]) return false;
      }
    }
    return true;
  }

  function createInitialState(difficulty) {
    const { puzzle, solution, given } = window.SudokuGenerator.generatePuzzle(difficulty);
    return {
      puzzle,
      solution,
      given,
      values: window.SudokuUtils.deepCopyGrid(puzzle),
      notes: window.SudokuUtils.emptyNotesGrid(),
      difficulty,
      hintsRemaining: DEFAULT_HINTS,
      elapsedSeconds: 0,
      selectedDigit: null,
      eraserMode: false,
      noteMode: false,
      history: [],
      solved: false
    };
  }

  function restoreState(saved) {
    return {
      puzzle: saved.puzzle,
      solution: saved.solution,
      given: saved.given,
      values: saved.values,
      notes: saved.notes,
      difficulty: saved.difficulty,
      hintsRemaining: saved.hintsRemaining,
      elapsedSeconds: saved.elapsedSeconds,
      selectedDigit: null,
      eraserMode: false,
      noteMode: false,
      history: [],
      solved: isBoardComplete(saved.values, saved.solution)
    };
  }

  function startTimer() {
    stopTimer();
    timerInterval = setInterval(() => {
      state.elapsedSeconds++;
      timerEl.textContent = window.SudokuUtils.formatTime(state.elapsedSeconds);
      persist();
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function persist() {
    window.SudokuStorage.saveGame(state);
  }

  function refreshUI() {
    window.SudokuBoard.render(state);
    window.SudokuInput.updateNumberPad(numberPadEl, state);
    timerEl.textContent = window.SudokuUtils.formatTime(state.elapsedSeconds);
    difficultyTextEl.textContent = DIFFICULTY_LABELS[state.difficulty] || state.difficulty;
    hintCountEl.textContent = String(state.hintsRemaining);
    hintBtn.disabled = state.hintsRemaining <= 0 || state.solved;
    noteBtn.classList.toggle('active', state.noteMode);
    eraserBtn.classList.toggle('active', state.eraserMode);
    undoBtn.disabled = state.history.length === 0;
  }

  function pushHistory(entry) {
    state.history.push(entry);
  }

  function clearCompletedSelection() {
    if (state.selectedDigit &&
      window.SudokuInput.countDigit(state.values, state.selectedDigit) >= 9) {
      state.selectedDigit = null;
    }
  }

  function afterChange() {
    clearCompletedSelection();
    persist();
    checkWin();
    refreshUI();
  }

  function checkWin() {
    if (state.solved) return;
    if (!isBoardComplete(state.values, state.solution)) return;
    state.solved = true;
    stopTimer();
    const isNewBest = window.SudokuStorage.saveBestTime(state.difficulty, state.elapsedSeconds);
    persist();
    showWinModal(isNewBest);
  }

  function showWinModal(isNewBest) {
    winTimeEl.textContent = window.SudokuUtils.formatTime(state.elapsedSeconds);
    const best = window.SudokuStorage.getBestTimes()[state.difficulty];
    winBestEl.textContent = best === undefined
      ? '--:--'
      : window.SudokuUtils.formatTime(best) + (isNewBest ? '（新紀錄！）' : '');
    winModal.classList.remove('hidden');
  }

  function handleCellClick(row, col) {
    if (!state || state.solved || state.given[row][col]) return;

    if (state.eraserMode) {
      const hasValue = state.values[row][col] !== 0;
      const hasNotes = state.notes[row][col].some(Boolean);
      if (!hasValue && !hasNotes) return;
      pushHistory({
        row, col,
        prevValue: state.values[row][col],
        prevNotes: state.notes[row][col].slice(),
        newValue: 0,
        newNotes: Array(9).fill(false)
      });
      state.values[row][col] = 0;
      state.notes[row][col] = Array(9).fill(false);
      afterChange();
      return;
    }

    if (!state.selectedDigit) return;
    const digit = state.selectedDigit;

    if (state.noteMode) {
      if (state.values[row][col] !== 0) return;
      const prevNotes = state.notes[row][col].slice();
      const newNotes = prevNotes.slice();
      newNotes[digit - 1] = !newNotes[digit - 1];
      pushHistory({
        row, col,
        prevValue: state.values[row][col],
        prevNotes,
        newValue: state.values[row][col],
        newNotes
      });
      state.notes[row][col] = newNotes;
      afterChange();
      return;
    }

    const prevValue = state.values[row][col];
    if (prevValue === digit) return;
    pushHistory({
      row, col,
      prevValue,
      prevNotes: state.notes[row][col].slice(),
      newValue: digit,
      newNotes: Array(9).fill(false)
    });
    state.values[row][col] = digit;
    state.notes[row][col] = Array(9).fill(false);
    afterChange();
  }

  function handleDigitClick(digit) {
    if (!state || state.solved) return;
    if (state.eraserMode) state.eraserMode = false;
    state.selectedDigit = state.selectedDigit === digit ? null : digit;
    refreshUI();
  }

  function handleUndo() {
    if (!state) return;
    const entry = state.history.pop();
    if (!entry) return;
    state.values[entry.row][entry.col] = entry.prevValue;
    state.notes[entry.row][entry.col] = entry.prevNotes;
    persist();
    refreshUI();
  }

  function handleNoteToggle() {
    if (!state || state.solved) return;
    state.noteMode = !state.noteMode;
    refreshUI();
  }

  function handleEraserToggle() {
    if (!state || state.solved) return;
    state.eraserMode = !state.eraserMode;
    if (state.eraserMode) state.selectedDigit = null;
    refreshUI();
  }

  function handleHint() {
    if (!state || state.hintsRemaining <= 0 || state.solved) return;
    const emptyCells = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (state.values[r][c] === 0) emptyCells.push([r, c]);
      }
    }
    if (emptyCells.length === 0) return;
    const [row, col] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const digit = state.solution[row][col];

    pushHistory({
      row, col,
      prevValue: state.values[row][col],
      prevNotes: state.notes[row][col].slice(),
      newValue: digit,
      newNotes: Array(9).fill(false)
    });
    state.values[row][col] = digit;
    state.notes[row][col] = Array(9).fill(false);
    state.hintsRemaining--;
    afterChange();
  }

  function openResetModal() {
    if (!state) return;
    resetModal.classList.remove('hidden');
  }

  function closeResetModal() {
    resetModal.classList.add('hidden');
  }

  function resetPuzzle() {
    if (!state) return;
    stopTimer();
    state.values = window.SudokuUtils.deepCopyGrid(state.puzzle);
    state.notes = window.SudokuUtils.emptyNotesGrid();
    state.hintsRemaining = DEFAULT_HINTS;
    state.elapsedSeconds = 0;
    state.selectedDigit = null;
    state.eraserMode = false;
    state.noteMode = false;
    state.history = [];
    state.solved = false;
    persist();
    refreshUI();
    startTimer();
    closeResetModal();
  }

  function startNewGame(difficulty) {
    stopTimer();
    state = createInitialState(difficulty);
    window.SudokuStorage.clearGame();
    persist();
    refreshUI();
    startTimer();
    closeDifficultyModal();
    winModal.classList.add('hidden');
  }

  function openDifficultyModal(canCancel) {
    cancelDifficultyBtn.classList.toggle('hidden', !canCancel);
    difficultyModal.classList.remove('hidden');
  }

  function closeDifficultyModal() {
    difficultyModal.classList.add('hidden');
  }

  function init() {
    window.SudokuBoard.init(boardEl, handleCellClick);
    window.SudokuInput.initNumberPad(numberPadEl, handleDigitClick);

    difficultyBtn.addEventListener('click', () => openDifficultyModal(true));
    cancelDifficultyBtn.addEventListener('click', closeDifficultyModal);
    undoBtn.addEventListener('click', handleUndo);
    noteBtn.addEventListener('click', handleNoteToggle);
    eraserBtn.addEventListener('click', handleEraserToggle);
    hintBtn.addEventListener('click', handleHint);
    resetBtn.addEventListener('click', openResetModal);
    confirmResetBtn.addEventListener('click', resetPuzzle);
    cancelResetBtn.addEventListener('click', closeResetModal);
    newGameBtn.addEventListener('click', () => {
      winModal.classList.add('hidden');
      openDifficultyModal(true);
    });

    document.querySelectorAll('.difficulty-option').forEach(btn => {
      btn.addEventListener('click', () => startNewGame(btn.dataset.difficulty));
    });

    const saved = window.SudokuStorage.loadGame();
    if (saved) {
      state = restoreState(saved);
      refreshUI();
      if (!state.solved) startTimer();
    } else {
      openDifficultyModal(false);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopTimer();
      } else if (state && !state.solved) {
        startTimer();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();

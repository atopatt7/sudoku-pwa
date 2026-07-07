(function () {
  const SIZE = 9;
  const BOX_SIZE = 3;

  function cloneGrid(grid) {
    return grid.map(row => row.slice());
  }

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function getCandidates(grid, row, col) {
    const used = new Set();
    for (let i = 0; i < SIZE; i++) {
      used.add(grid[row][i]);
      used.add(grid[i][col]);
    }
    const boxRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;
    const boxCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;
    for (let r = boxRow; r < boxRow + BOX_SIZE; r++) {
      for (let c = boxCol; c < boxCol + BOX_SIZE; c++) {
        used.add(grid[r][c]);
      }
    }
    const candidates = [];
    for (let n = 1; n <= SIZE; n++) {
      if (!used.has(n)) candidates.push(n);
    }
    return candidates;
  }

  // Picks the empty cell with fewest candidates (MRV heuristic) to keep
  // both generation and uniqueness-checking fast enough for mobile devices.
  function findBestEmptyCell(grid) {
    let best = null;
    let bestCandidates = null;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (grid[r][c] !== 0) continue;
        const candidates = getCandidates(grid, r, c);
        if (candidates.length === 0) return { row: r, col: c, candidates };
        if (!bestCandidates || candidates.length < bestCandidates.length) {
          best = { row: r, col: c, candidates };
          bestCandidates = candidates;
          if (candidates.length === 1) return best;
        }
      }
    }
    return best;
  }

  function solve(grid, options = {}) {
    const { randomize = false } = options;
    const working = cloneGrid(grid);

    function backtrack() {
      const empty = findBestEmptyCell(working);
      if (!empty) return true;
      const { row, col } = empty;
      let candidates = empty.candidates;
      if (randomize) candidates = shuffle(candidates.slice());
      for (const n of candidates) {
        working[row][col] = n;
        if (backtrack()) return true;
        working[row][col] = 0;
      }
      return false;
    }

    return backtrack() ? working : null;
  }

  function countSolutions(grid, limit = 2) {
    const working = cloneGrid(grid);
    let count = 0;

    function backtrack() {
      if (count >= limit) return;
      const empty = findBestEmptyCell(working);
      if (!empty) {
        count++;
        return;
      }
      const { row, col, candidates } = empty;
      for (const n of candidates) {
        working[row][col] = n;
        backtrack();
        working[row][col] = 0;
        if (count >= limit) return;
      }
    }

    backtrack();
    return count;
  }

  function hasConflict(grid, row, col, digit) {
    for (let i = 0; i < SIZE; i++) {
      if (i !== col && grid[row][i] === digit) return true;
      if (i !== row && grid[i][col] === digit) return true;
    }
    const boxRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;
    const boxCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;
    for (let r = boxRow; r < boxRow + BOX_SIZE; r++) {
      for (let c = boxCol; c < boxCol + BOX_SIZE; c++) {
        if ((r !== row || c !== col) && grid[r][c] === digit) return true;
      }
    }
    return false;
  }

  window.SudokuSolver = { solve, countSolutions, getCandidates, hasConflict, cloneGrid, shuffle };
})();

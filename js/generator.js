(function () {
  const SIZE = 9;
  const DIFFICULTY_HOLES = {
    easy: 36,
    medium: 45,
    hard: 52,
    expert: 58
  };
  const MAX_GENERATION_ATTEMPTS = 8;

  function emptyGrid() {
    return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  }

  function generateSolvedGrid() {
    return window.SudokuSolver.solve(emptyGrid(), { randomize: true });
  }

  // Removes cells one at a time in random order, keeping a removal only if
  // the remaining puzzle still has exactly one solution.
  function digHoles(solvedGrid, holesTarget) {
    const puzzle = window.SudokuSolver.cloneGrid(solvedGrid);
    const positions = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) positions.push([r, c]);
    }
    window.SudokuSolver.shuffle(positions);

    let removed = 0;
    for (const [r, c] of positions) {
      if (removed >= holesTarget) break;
      const backup = puzzle[r][c];
      puzzle[r][c] = 0;
      const solutions = window.SudokuSolver.countSolutions(puzzle, 2);
      if (solutions !== 1) {
        puzzle[r][c] = backup;
      } else {
        removed++;
      }
    }
    return { puzzle, removed };
  }

  function generatePuzzle(difficulty) {
    const holesTarget = DIFFICULTY_HOLES[difficulty] ?? DIFFICULTY_HOLES.medium;
    let best = null;

    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const solution = generateSolvedGrid();
      const { puzzle, removed } = digHoles(solution, holesTarget);
      if (!best || removed > best.removed) {
        best = { puzzle, solution, removed };
      }
      if (removed >= holesTarget) break;
    }

    const given = best.puzzle.map(row => row.map(v => v !== 0));
    return {
      puzzle: best.puzzle,
      solution: best.solution,
      given,
      difficulty
    };
  }

  window.SudokuGenerator = { generatePuzzle, DIFFICULTY_HOLES };
})();

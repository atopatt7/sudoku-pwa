(function () {
  const SIZE = 9;
  let boardEl = null;

  function init(container, onCellClick) {
    boardEl = container;
    boardEl.innerHTML = '';
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.row = String(r);
        cell.dataset.col = String(c);
        if (c === 2 || c === 5) cell.classList.add('border-right-thick');
        if (r === 2 || r === 5) cell.classList.add('border-bottom-thick');
        cell.addEventListener('click', () => onCellClick(r, c));
        boardEl.appendChild(cell);
      }
    }
  }

  function render(state) {
    if (!boardEl) return;
    const cells = boardEl.children;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const idx = r * SIZE + c;
        const cell = cells[idx];
        const value = state.values[r][c];
        const isGiven = state.given[r][c];

        cell.classList.toggle('given', isGiven);
        cell.classList.toggle('filled', !isGiven && value !== 0);

        const dimmed = !isGiven && value === 0 && !!state.selectedDigit &&
          window.SudokuSolver.hasConflict(state.values, r, c, state.selectedDigit);
        cell.classList.toggle('dimmed', dimmed);

        cell.classList.toggle('selected-value', value !== 0 && state.selectedDigit === value);

        const isError = !isGiven && value !== 0 &&
          window.SudokuSolver.hasConflict(state.values, r, c, value);
        cell.classList.toggle('error', isError);

        if (value !== 0) {
          cell.classList.remove('notes');
          cell.textContent = String(value);
        } else {
          const notes = state.notes[r][c];
          const hasNotes = notes.some(Boolean);
          if (hasNotes) {
            cell.classList.add('notes');
            cell.textContent = '';
            let grid = cell.querySelector('.notes-grid');
            if (!grid) {
              grid = document.createElement('div');
              grid.className = 'notes-grid';
              for (let n = 1; n <= 9; n++) {
                const span = document.createElement('span');
                grid.appendChild(span);
              }
              cell.appendChild(grid);
            }
            const spans = grid.children;
            for (let n = 1; n <= 9; n++) {
              spans[n - 1].textContent = notes[n - 1] ? String(n) : '';
            }
          } else {
            cell.classList.remove('notes');
            cell.textContent = '';
          }
        }
      }
    }
  }

  window.SudokuBoard = { init, render };
})();

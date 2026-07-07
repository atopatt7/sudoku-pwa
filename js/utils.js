(function () {
  function formatTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function emptyNotesGrid() {
    return Array.from({ length: 9 }, () =>
      Array.from({ length: 9 }, () => Array(9).fill(false))
    );
  }

  function deepCopyGrid(grid) {
    return grid.map(row => row.slice());
  }

  window.SudokuUtils = { formatTime, emptyNotesGrid, deepCopyGrid };
})();

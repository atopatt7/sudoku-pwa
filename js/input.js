(function () {
  function initNumberPad(container, onDigitClick) {
    container.innerHTML = '';
    for (let n = 1; n <= 9; n++) {
      const btn = document.createElement('button');
      btn.className = 'num-btn';
      btn.textContent = String(n);
      btn.dataset.digit = String(n);
      btn.addEventListener('click', () => onDigitClick(n));
      container.appendChild(btn);
    }
  }

  function countDigit(values, digit) {
    let count = 0;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (values[r][c] === digit) count++;
      }
    }
    return count;
  }

  function updateNumberPad(container, state) {
    const buttons = container.children;
    for (let i = 0; i < buttons.length; i++) {
      const digit = i + 1;
      const btn = buttons[i];
      const complete = countDigit(state.values, digit) >= 9;
      btn.disabled = complete;
      btn.classList.toggle('complete', complete);
      btn.classList.toggle('selected', !state.eraserMode && state.selectedDigit === digit);
    }
  }

  window.SudokuInput = { initNumberPad, updateNumberPad, countDigit };
})();

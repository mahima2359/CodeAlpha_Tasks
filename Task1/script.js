(function () {
  const currentEl = document.getElementById('current');
  const historyEl = document.getElementById('history');

  let current = '0';
  let previous = null;
  let operator = null;
  let justEvaluated = false;
  let overwrite = true; // next digit replaces the display

  const MAX_DIGITS = 14;

  function formatNumber(numStr) {
    if (numStr === 'Error') return numStr;
    const num = Number(numStr);
    if (!isFinite(num)) return 'Error';

    // Preserve trailing decimal point/zeros the user is typing
    if (numStr.includes('.') && !numStr.endsWith('.')) {
      const [intPart, decPart] = numStr.split('.');
      const formattedInt = Number(intPart).toLocaleString('en-US');
      return formattedInt + '.' + decPart;
    }
    if (numStr.endsWith('.')) {
      const intPart = numStr.slice(0, -1);
      return Number(intPart).toLocaleString('en-US') + '.';
    }
    return num.toLocaleString('en-US', { maximumFractionDigits: 10 });
  }

  function updateDisplay() {
    currentEl.textContent = formatNumber(current);
    if (operator && previous !== null) {
      historyEl.textContent = `${formatNumber(previous)} ${operator}`;
    } else {
      historyEl.textContent = '\u00A0';
    }
    // auto-scroll to the right so newest digits are visible
    currentEl.scrollLeft = currentEl.scrollWidth;
  }

  function inputDigit(d) {
    if (justEvaluated) {
      current = '0';
      previous = null;
      operator = null;
      justEvaluated = false;
      overwrite = true;
    }
    if (overwrite) {
      current = d === '0' ? '0' : d;
      overwrite = false;
    } else {
      if (current.replace('-', '').replace('.', '').length >= MAX_DIGITS) return;
      current = current === '0' ? d : current + d;
    }
    updateDisplay();
  }

  function inputDecimal() {
    if (justEvaluated) {
      current = '0';
      previous = null;
      operator = null;
      justEvaluated = false;
      overwrite = false;
    }
    if (overwrite) {
      current = '0.';
      overwrite = false;
    } else if (!current.includes('.')) {
      current += '.';
    }
    updateDisplay();
  }

  function clearAll() {
    current = '0';
    previous = null;
    operator = null;
    justEvaluated = false;
    overwrite = true;
    updateDisplay();
  }

  function negate() {
    if (current === '0') return;
    current = current.startsWith('-') ? current.slice(1) : '-' + current;
    updateDisplay();
  }

  function percent() {
    const val = parseFloat(current);
    if (isNaN(val)) return;
    current = String(val / 100);
    overwrite = true;
    updateDisplay();
  }

  function compute(a, b, op) {
    switch (op) {
      case '+': return a + b;
      case '−': return a - b;
      case '×': return a * b;
      case '÷': return b === 0 ? NaN : a / b;
      default: return b;
    }
  }

  function chooseOperator(op) {
    if (operator && !overwrite) {
      // chain: evaluate pending operation first
      const result = compute(previous, parseFloat(current), operator);
      previous = isNaN(result) ? null : roundResult(result);
      current = isNaN(result) ? 'Error' : String(previous);
    } else {
      previous = parseFloat(current);
    }
    operator = op;
    justEvaluated = false;
    overwrite = true;
    updateDisplay();
    highlightOperator(op);
  }

  function roundResult(n) {
    return Math.round((n + Number.EPSILON) * 1e10) / 1e10;
  }

  function equals() {
    if (operator === null || previous === null) return;
    const result = compute(previous, parseFloat(current), operator);
    if (isNaN(result) || !isFinite(result)) {
      current = 'Error';
      previous = null;
      operator = null;
    } else {
      current = String(roundResult(result));
      previous = null;
      operator = null;
    }
    justEvaluated = true;
    overwrite = true;
    updateDisplay();
    clearOperatorHighlight();
  }

  function highlightOperator(op) {
    clearOperatorHighlight();
    document.querySelectorAll('.btn-op').forEach(btn => {
      if (btn.dataset.op === op) btn.classList.add('active');
    });
  }
  function clearOperatorHighlight() {
    document.querySelectorAll('.btn-op').forEach(btn => btn.classList.remove('active'));
  }

  function pressFlash(el) {
    if (!el) return;
    el.classList.add('pressed');
    setTimeout(() => el.classList.remove('pressed'), 100);
  }

  document.querySelectorAll('button[data-num]').forEach(btn => {
    btn.addEventListener('click', () => { inputDigit(btn.dataset.num); pressFlash(btn); });
  });

  document.querySelectorAll('button[data-op]').forEach(btn => {
    btn.addEventListener('click', () => { chooseOperator(btn.dataset.op); pressFlash(btn); });
  });

  document.querySelectorAll('button[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      if (action === 'clear') clearAll();
      else if (action === 'negate') negate();
      else if (action === 'percent') percent();
      else if (action === 'decimal') inputDecimal();
      else if (action === 'equals') equals();
      pressFlash(btn);
    });
  });

  // Keyboard support
  window.addEventListener('keydown', (e) => {
    const key = e.key;
    if (/^[0-9]$/.test(key)) {
      inputDigit(key);
      pressFlash(document.querySelector(`button[data-num="${key}"]`));
    } else if (key === '.') {
      inputDecimal();
      pressFlash(document.querySelector('button[data-action="decimal"]'));
    } else if (key === '+' ) {
      chooseOperator('+');
      pressFlash(document.querySelector('button[data-op="+"]'));
    } else if (key === '-') {
      chooseOperator('−');
      pressFlash(document.querySelector('button[data-op="−"]'));
    } else if (key === '*') {
      chooseOperator('×');
      pressFlash(document.querySelector('button[data-op="×"]'));
    } else if (key === '/') {
      e.preventDefault();
      chooseOperator('÷');
      pressFlash(document.querySelector('button[data-op="÷"]'));
    } else if (key === 'Enter' || key === '=') {
      equals();
      pressFlash(document.querySelector('button[data-action="equals"]'));
    } else if (key === 'Escape') {
      clearAll();
      pressFlash(document.querySelector('button[data-action="clear"]'));
    } else if (key === 'Backspace') {
      if (current.length > 1) {
        current = current.slice(0, -1);
      } else {
        current = '0';
        overwrite = true;
      }
      updateDisplay();
    } else if (key === '%') {
      percent();
      pressFlash(document.querySelector('button[data-action="percent"]'));
    }
  });

  updateDisplay();
})();

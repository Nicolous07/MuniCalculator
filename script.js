/**
 * ═══════════════════════════════════════════════════════════
 *  MUNICRYPTRIX – Intelligent Scientific Engine
 *  script.js  |  Core calculator logic
 *  Features: scientific math, memory, history, keyboard,
 *            Web Audio sound effects, error handling
 * ═══════════════════════════════════════════════════════════
 */

'use strict';

/* ── State ──────────────────────────────────────────────── */
const state = {
  expression: '',   // raw string shown on display
  memory:     0,    // stored memory value
  angleMode:  'DEG', // 'DEG' or 'RAD'
  history:    [],   // array of { expr, result, timestamp }
  hasError:   false,
  justEvaluated: false, // true after = pressed (affects next input)
};

/* ── DOM refs ────────────────────────────────────────────── */
const dom = {
  expression:      document.getElementById('expression'),
  result:          document.getElementById('result'),
  errorMsg:        document.getElementById('error-msg'),
  memIndicator:    document.getElementById('memory-indicator'),
  angleMode:       document.getElementById('angle-mode'),
  historyList:     document.getElementById('history-list'),
  clearHistory:    document.getElementById('clearHistory'),
};

/* ── Web Audio Context (sound effects) ─────────────────── */
let audioCtx = null;

/**
 * Lazily create AudioContext on first user gesture (browser policy).
 */
function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

/**
 * Play a short synthetic beep.
 * @param {number} freq   Frequency in Hz
 * @param {string} type   Oscillator type: 'sine'|'square'|'triangle'|'sawtooth'
 * @param {number} dur    Duration in seconds
 * @param {number} vol    Volume 0–1
 */
function playBeep(freq = 440, type = 'sine', dur = 0.06, vol = 0.08) {
  try {
    const ctx  = getAudioCtx();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type            = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch (_) { /* Audio not supported – silently ignore */ }
}

/** Different beep flavours for different button categories */
function playSound(category) {
  switch (category) {
    case 'num':     playBeep(600,  'sine',     0.05, 0.07); break;
    case 'op':      playBeep(440,  'triangle', 0.07, 0.09); break;
    case 'sci':     playBeep(880,  'sine',     0.08, 0.07); break;
    case 'util':    playBeep(300,  'square',   0.06, 0.06); break;
    case 'equals':  playBeep(1000, 'sine',     0.12, 0.1);  break;
    case 'clear':   playBeep(200,  'sawtooth', 0.1,  0.08); break;
    case 'error':   playBeep(150,  'square',   0.2,  0.1);  break;
    default:        playBeep(500,  'sine',     0.05, 0.06); break;
  }
}

/* ── Display update ─────────────────────────────────────── */
/**
 * Refresh both the expression and result on the display.
 * @param {string|number} result  Value to show in the result field
 */
function updateDisplay(result = null) {
  dom.expression.textContent = prettifyExpression(state.expression);
  if (result !== null) {
    dom.result.textContent = formatNumber(result);
    // flash animation
    dom.result.classList.remove('result-flash');
    void dom.result.offsetWidth; // reflow trick
    dom.result.classList.add('result-flash');
  }
}

/**
 * Replace internal operator symbols with pretty Unicode for the display.
 */
function prettifyExpression(expr) {
  return expr
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/\bPI\b/g, 'π')
    .replace(/\bMath\.E\b/g, 'e')
    .replace(/\bMath\.sqrt\(/g, '√(')
    .replace(/\bMath\.cbrt\(/g, '∛(')
    .replace(/\bMath\.abs\(/g, '|')
    .replace(/\bMath\.log10\(/g, 'log(')
    .replace(/\bMath\.log\(/g, 'ln(')
    .replace(/\bMath\.sin\(/g, 'sin(')
    .replace(/\bMath\.cos\(/g, 'cos(')
    .replace(/\bMath\.tan\(/g, 'tan(')
    .replace(/\bMath\.asin\(/g, 'sin⁻¹(')
    .replace(/\bMath\.acos\(/g, 'cos⁻¹(')
    .replace(/\bMath\.atan\(/g, 'tan⁻¹(')
    .replace(/\bfact\(/g, '!(')
    .replace(/\*\*/g, '^');
}

/**
 * Format numbers: limit decimal places, handle Infinity/NaN nicely.
 */
function formatNumber(n) {
  if (typeof n !== 'number') return String(n);
  if (!isFinite(n)) return n > 0 ? '∞' : (isNaN(n) ? 'UNDEFINED' : '-∞');
  // If very large or very small, use exponential notation
  if (Math.abs(n) > 1e12 || (Math.abs(n) < 1e-7 && n !== 0)) {
    return n.toExponential(6);
  }
  // Trim floating-point noise (e.g. 0.1+0.2 = 0.30000000000000004)
  const rounded = parseFloat(n.toPrecision(12));
  return String(rounded);
}

/* ── Error display ─────────────────────────────────────── */
function showError(msg = 'SYNTAX ERROR') {
  dom.errorMsg.textContent = msg;
  dom.errorMsg.classList.remove('hidden');
  dom.result.textContent = '---';
  state.hasError = true;
  playSound('error');
  setTimeout(() => dom.errorMsg.classList.add('hidden'), 2500);
}
function clearError() {
  dom.errorMsg.classList.add('hidden');
  state.hasError = false;
}

/* ── Math helpers ─────────────────────────────────────── */
/**
 * Factorial – only defined for non-negative integers.
 */
function fact(n) {
  if (n < 0 || !Number.isInteger(n)) throw new Error('Factorial requires non-negative integer');
  if (n > 170) return Infinity;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

/**
 * Convert degrees → radians (used when mode = DEG).
 */
const toRad = (d) => (d * Math.PI) / 180;

/* ── Expression builder ─────────────────────────────────── */
/**
 * Translate the display-level expression string into a safe JS string
 * that can be evaluated with Function().
 */
function buildEvalString(expr) {
  let s = expr;

  // Replace display operators with JS equivalents
  s = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');

  // Replace constants
  s = s.replace(/\bPI\b/g,    'Math.PI');
  s = s.replace(/\bE\b/g,     'Math.E');

  // Trig: handle DEG/RAD mode
  if (state.angleMode === 'DEG') {
    s = s.replace(/\bsin\(/g,  '(Math.sin(Math.PI/180*')
         .replace(/\bcos\(/g,  '(Math.cos(Math.PI/180*')
         .replace(/\btan\(/g,  '(Math.tan(Math.PI/180*');

    // For inverse trig (output in degrees)
    s = s.replace(/\basin\(/g, '(180/Math.PI*Math.asin(')
         .replace(/\bacos\(/g, '(180/Math.PI*Math.acos(')
         .replace(/\batan\(/g, '(180/Math.PI*Math.atan(');
  } else {
    s = s.replace(/\bsin\(/g,  'Math.sin(')
         .replace(/\bcos\(/g,  'Math.cos(')
         .replace(/\btan\(/g,  'Math.tan(')
         .replace(/\basin\(/g, 'Math.asin(')
         .replace(/\bacos\(/g, 'Math.acos(')
         .replace(/\batan\(/g, 'Math.atan(');
  }

  // Other math functions
  s = s.replace(/\bsqrt\(/g,  'Math.sqrt(')
       .replace(/\bcbrt\(/g,  'Math.cbrt(')
       .replace(/\babs\(/g,   'Math.abs(')
       .replace(/\blog\(/g,   'Math.log10(')
       .replace(/\bln\(/g,    'Math.log(')
       .replace(/\bfact\(/g,  'fact(');

  // Close extra parentheses from DEG trig substitution
  // Each trig function injection adds one extra open paren, so we need to
  // balance them: count open minus close
  const open  = (s.match(/\(/g) || []).length;
  const close = (s.match(/\)/g) || []).length;
  if (open > close) s += ')'.repeat(open - close);

  return s;
}

/**
 * Safely evaluate the expression string.
 * Returns a number or throws.
 */
function safeEval(expr) {
  const s = buildEvalString(expr);
  // Whitelist check – only allow safe characters
  if (/[^0-9+\-*/.(),\s%^a-zA-Z_]/.test(s)) {
    throw new Error('Disallowed characters');
  }
  // Use Function constructor (safer than eval in strict mode context,
  // with the whitelist above as the guard)
  // eslint-disable-next-line no-new-func
  const result = new Function('Math', 'fact', `"use strict"; return (${s});`)(Math, fact);
  if (typeof result !== 'number') throw new Error('Non-numeric result');
  return result;
}

/* ── Core actions ─────────────────────────────────────────── */
/**
 * Append a string fragment to the current expression.
 */
function appendToExpression(value) {
  // If we just evaluated and user presses a digit/constant, start fresh
  if (state.justEvaluated) {
    const isDigitOrConst = /^[0-9.]$/.test(value) || value === 'PI' || value === 'E';
    if (isDigitOrConst) state.expression = '';
    state.justEvaluated = false;
  }
  clearError();
  state.expression += value;
  updateDisplay();
}

/**
 * Delete the last character from the expression.
 */
function deleteLast() {
  if (state.expression.length === 0) return;
  // Try to delete a whole token (e.g. "sin(", "log(", "sqrt(")
  const tokens = ['sqrt(', 'cbrt(', 'fact(', 'abs(', 'log(', 'ln(',
                  'sin(', 'cos(', 'tan(', 'asin(', 'acos(', 'atan(',
                  'PI', 'E'];
  for (const tok of tokens) {
    if (state.expression.endsWith(tok)) {
      state.expression = state.expression.slice(0, -tok.length);
      updateDisplay();
      return;
    }
  }
  state.expression = state.expression.slice(0, -1);
  updateDisplay();
}

/**
 * Evaluate the current expression and show the result.
 */
function evaluate() {
  if (!state.expression.trim()) return;
  let result;
  try {
    result = safeEval(state.expression);
    if (isNaN(result) && state.expression !== 'NaN') {
      showError('UNDEFINED');
      return;
    }
    // Add to history
    addHistory(state.expression, result);
    // Update display
    const formatted = formatNumber(result);
    dom.result.textContent = formatted;
    dom.result.classList.remove('result-flash');
    void dom.result.offsetWidth;
    dom.result.classList.add('result-flash');
    // Set expression to result for chaining
    state.expression = formatted.replace('∞', 'Infinity');
    updateDisplay(result);
    state.justEvaluated = true;
    playSound('equals');
  } catch (err) {
    showError('SYNTAX ERROR');
  }
}

/**
 * Clear everything.
 */
function allClear() {
  state.expression = '';
  state.justEvaluated = false;
  clearError();
  dom.result.textContent = '0';
  dom.expression.textContent = '';
  playSound('clear');
}

/* ── Memory functions ─────────────────────────────────────── */
function memoryAdd() {
  try {
    const val = safeEval(state.expression || '0');
    state.memory += val;
    dom.memIndicator.classList.remove('hidden');
    playSound('util');
    flashMemBadge();
  } catch (_) { showError('MEMORY ERROR'); }
}
function memorySubtract() {
  try {
    const val = safeEval(state.expression || '0');
    state.memory -= val;
    dom.memIndicator.classList.remove('hidden');
    playSound('util');
    flashMemBadge();
  } catch (_) { showError('MEMORY ERROR'); }
}
function memoryRecall() {
  const val = formatNumber(state.memory);
  state.expression += val;
  updateDisplay();
  playSound('util');
}
function memoryClear() {
  state.memory = 0;
  dom.memIndicator.classList.add('hidden');
  playSound('util');
}
function flashMemBadge() {
  dom.memIndicator.style.opacity = '0.3';
  setTimeout(() => { dom.memIndicator.style.opacity = '1'; }, 150);
}

/* ── Angle mode toggle ─────────────────────────────────── */
function toggleAngle() {
  state.angleMode = state.angleMode === 'DEG' ? 'RAD' : 'DEG';
  dom.angleMode.textContent = state.angleMode;
  playSound('util');
}

/* ── History ──────────────────────────────────────────────── */
function addHistory(expr, result) {
  const entry = {
    expr:      prettifyExpression(expr),
    result:    formatNumber(result),
    timestamp: new Date().toLocaleTimeString(),
  };
  state.history.unshift(entry); // newest first
  if (state.history.length > 50) state.history.pop(); // limit
  renderHistory();
}

function renderHistory() {
  if (state.history.length === 0) {
    dom.historyList.innerHTML = '<div class="history-empty">No computations yet…</div>';
    return;
  }
  dom.historyList.innerHTML = state.history.map((h, i) => `
    <div class="history-entry" data-index="${i}" role="button" tabindex="0"
         title="Click to reuse expression" aria-label="${h.expr} = ${h.result}">
      <div class="history-expr">${escapeHtml(h.expr)}</div>
      <div class="history-res">= ${escapeHtml(h.result)}</div>
      <div class="history-ts">${h.timestamp}</div>
    </div>
  `).join('');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Click a history entry to reload that expression */
dom.historyList.addEventListener('click', (e) => {
  const entry = e.target.closest('.history-entry');
  if (!entry) return;
  const idx = Number(entry.dataset.index);
  const h   = state.history[idx];
  if (!h) return;
  // Convert display expression back to internal format
  state.expression = h.result; // load the result for chaining
  dom.result.textContent = h.result;
  updateDisplay();
  playSound('num');
});

dom.clearHistory.addEventListener('click', () => {
  state.history = [];
  renderHistory();
  playSound('clear');
});

/* ── Button click handler ─────────────────────────────────── */
document.querySelector('.button-grid').addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn) return;
  const action = btn.dataset.action;
  if (!action) return;

  // Determine sound category from CSS class
  let soundCat = 'num';
  if (btn.classList.contains('btn-sci'))      soundCat = 'sci';
  else if (btn.classList.contains('btn-op'))  soundCat = 'op';
  else if (btn.classList.contains('btn-util'))soundCat = 'util';
  else if (btn.classList.contains('btn-clear'))    soundCat = 'clear';
  else if (btn.classList.contains('btn-backspace')) soundCat = 'clear';
  else if (btn.classList.contains('btn-equals'))    soundCat = 'equals';
  else if (btn.classList.contains('btn-bracket'))   soundCat = 'op';

  handleAction(action, soundCat);
});

/**
 * Central action dispatcher.
 */
function handleAction(action, soundCat = 'num') {
  switch (action) {

    /* Clear & delete */
    case 'AC':  allClear(); return;
    case 'DEL': playSound('clear'); deleteLast(); return;

    /* Evaluate */
    case '=': evaluate(); return;

    /* Memory */
    case 'Mplus':  memoryAdd();      return;
    case 'Mminus': memorySubtract(); return;
    case 'MR':     memoryRecall();   return;
    case 'MC':     memoryClear();    return;

    /* Angle toggle */
    case 'toggleAngle': toggleAngle(); return;

    /* x² shorthand */
    case 'x2':
      playSound(soundCat);
      appendToExpression('**2');
      return;

    /* 1/x shorthand */
    case '1/x':
      playSound(soundCat);
      if (state.expression) {
        state.expression = `(1/(${state.expression}))`;
        updateDisplay();
      }
      return;

    /* Display operators – map to internal equivalents */
    case '×': playSound(soundCat); appendToExpression('*');  return;
    case '÷': playSound(soundCat); appendToExpression('/');  return;
    case '−': playSound(soundCat); appendToExpression('-');  return;

    /* Scientific functions that need an open paren */
    case 'sin(':  case 'cos(':  case 'tan(':
    case 'asin(': case 'acos(': case 'atan(':
    case 'sqrt(': case 'cbrt(': case 'log(':
    case 'ln(':   case 'fact(': case 'abs(':
      playSound('sci');
      appendToExpression(action);
      return;

    /* Constants */
    case 'PI': playSound('sci'); appendToExpression('PI'); return;
    case 'E':  playSound('sci'); appendToExpression('E');  return;

    /* Default – append the action string as-is */
    default:
      playSound(soundCat);
      appendToExpression(action);
  }
}

/* ── Keyboard support ─────────────────────────────────────── */
const KEY_MAP = {
  'Enter':      '=',
  '=':          '=',
  'Escape':     'AC',
  'Backspace':  'DEL',
  'Delete':     'AC',
  '+':          '+',
  '-':          '−',
  '*':          '×',
  '/':          '÷',
  '(':          '(',
  ')':          ')',
  '.':          '.',
  '%':          '%',
  '^':          '**',
  's':          'sin(',
  'c':          'cos(',
  't':          'tan(',
  'l':          'log(',
  'n':          'ln(',
  'r':          'sqrt(',
  'p':          'PI',
  'e':          'E',
  '!':          'fact(',
};

document.addEventListener('keydown', (e) => {
  // Ignore if typing in an input element
  if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

  // Number keys
  if (/^[0-9]$/.test(e.key)) {
    e.preventDefault();
    handleAction(e.key, 'num');
    return;
  }

  // Mapped keys
  const mapped = KEY_MAP[e.key];
  if (mapped !== undefined) {
    e.preventDefault();
    let cat = 'num';
    if (['+', '−', '×', '÷', '**', '%'].includes(mapped)) cat = 'op';
    else if (mapped === '=' || mapped === 'Enter')           cat = 'equals';
    else if (mapped === 'AC' || mapped === 'DEL')            cat = 'clear';
    else if (['sin(', 'cos(', 'tan(', 'log(', 'ln(', 'sqrt(', 'PI', 'E', 'fact('].includes(mapped)) cat = 'sci';
    handleAction(mapped, cat);
  }
});

/* ── Button ripple effect ─────────────────────────────────── */
document.querySelector('.button-grid').addEventListener('mousedown', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  // Brief brightness flash
  btn.style.filter = 'brightness(1.5)';
  setTimeout(() => { btn.style.filter = ''; }, 120);
});

/* ── Init ─────────────────────────────────────────────────── */
(function init() {
  renderHistory();
  updateDisplay(0);
  dom.angleMode.textContent = state.angleMode;
  console.log('%c MUNICRYPTRIX booted ✓', 'color:#00d4ff; font-family:monospace; font-size:14px;');
})();

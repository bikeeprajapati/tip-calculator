/* ─────────────────────────────────────────────────────
   app.js — SplitEasy Tip Calculator
   ───────────────────────────────────────────────────── */

/* ── State ── */
const state = {
  bill:        '',
  tip:         '',
  people:      1,
  activePreset: null,
};

/* ── DOM References ── */
const billInput   = document.getElementById('bill');
const tipInput    = document.getElementById('tip');
const peopleInput = document.getElementById('people');
const peopleDec   = document.getElementById('people-dec');
const peopleInc   = document.getElementById('people-inc');
const presetBtns  = document.querySelectorAll('.preset-btn');
const resetBtn    = document.getElementById('reset-btn');
const resultsEl   = document.getElementById('results-content');

const billError   = document.getElementById('bill-error');
const tipError    = document.getElementById('tip-error');
const peopleError = document.getElementById('people-error');

/* ── Validation ── */
function validateBill(val) {
  if (val === '' || val === null) return null; // empty = no error yet
  const n = parseFloat(val);
  if (isNaN(n))       return 'Enter a valid number';
  if (n < 0)          return 'Bill cannot be negative';
  if (n === 0)        return 'Bill must be greater than 0';
  if (n > 10_000_000) return 'Amount seems too large';
  return null;
}

function validateTip(val) {
  if (val === '' || val === null) return null;
  const n = parseFloat(val);
  if (isNaN(n)) return 'Enter a valid number';
  if (n < 0)    return 'Tip cannot be negative';
  if (n > 100)  return 'Tip capped at 100%';
  return null;
}

function validatePeople(val) {
  if (!val || val === '')              return 'Enter number of people';
  const n = parseInt(val, 10);
  if (isNaN(n) || !Number.isInteger(n)) return 'Must be a whole number';
  if (n < 1)                           return 'At least 1 person required';
  if (n > 999)                         return 'Maximum 999 people';
  return null;
}

/* ── Error display helpers ── */
function showError(msgEl, inputEl, message) {
  msgEl.textContent = message;
  msgEl.classList.add('visible');
  inputEl.classList.add('has-error');
  inputEl.setAttribute('aria-invalid', 'true');
}

function clearError(msgEl, inputEl) {
  msgEl.textContent = '';
  msgEl.classList.remove('visible');
  inputEl.classList.remove('has-error');
  inputEl.removeAttribute('aria-invalid');
}

/* ── Rounding policy ──────────────────────────────────
   Round UP each share to 2 decimal places (ceiling).
   The group never underpays; any leftover paisa stays
   with the payer. See ANSWERS.md for the full rationale.
   ───────────────────────────────────────────────────── */
function ceilTwoDP(n) {
  return Math.ceil(n * 100) / 100;
}

/* ── Number formatter (Indian locale) ── */
function fmt(n) {
  return n.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/* ── Render: empty state ── */
function renderPlaceholder() {
  resultsEl.innerHTML = `
    <div class="placeholder" aria-label="Enter bill details to see results">
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect x="6" y="8" width="28" height="24" rx="3"
              stroke="currentColor" stroke-width="1.5"/>
        <path d="M12 16h16M12 20h10M12 24h8"
              stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
      <p>Enter a bill amount<br/>to see the split</p>
    </div>`;
}

/* ── Render: results ── */
function renderResults({ bill, tipPct, tipAmount, grandTotal, perPerson, people }) {
  const perLabel = people === 1 ? 'Total (1 person)' : `Each of ${people} people`;

  resultsEl.innerHTML = `
    <div class="per-person-card fade-in"
         aria-label="Per person share: Rs ${fmt(perPerson)}">
      <p class="per-person-label">${perLabel} pays</p>
      <p class="per-person-amount">Rs ${fmt(perPerson)}</p>
      <p class="per-person-sub">bill + tip · rounded up to nearest paisa</p>
    </div>

    <div class="breakdown" aria-label="Detailed breakdown">
      <div class="breakdown-row">
        <span class="breakdown-label">Bill</span>
        <span class="breakdown-value">Rs ${fmt(bill)}</span>
      </div>
      <div class="breakdown-row">
        <span class="breakdown-label">Tip (${tipPct}%)</span>
        <span class="breakdown-value">Rs ${fmt(tipAmount)}</span>
      </div>
      <div class="breakdown-row">
        <span class="breakdown-label">Grand Total</span>
        <span class="breakdown-value highlight">Rs ${fmt(grandTotal)}</span>
      </div>
      ${people > 1 ? `
      <div class="breakdown-row">
        <span class="breakdown-label">Each Person</span>
        <span class="breakdown-value highlight">Rs ${fmt(perPerson)}</span>
      </div>` : ''}
    </div>`;
}

/* ── Core compute function ── */
function compute() {
  const billVal   = state.bill;
  const tipVal    = state.tip;
  const peopleVal = state.people;

  const bErr = validateBill(billVal);
  const tErr = validateTip(tipVal);
  const pErr = validatePeople(peopleVal);

  // Show or clear each error
  if (bErr && billVal !== '') showError(billError, billInput, bErr);
  else clearError(billError, billInput);

  if (tErr && tipVal !== '') showError(tipError, tipInput, tErr);
  else clearError(tipError, tipInput);

  if (pErr) showError(peopleError, peopleInput, pErr);
  else clearError(peopleError, peopleInput);

  // Only render results when all inputs are valid
  const hasValidBill   = billVal !== '' && !bErr;
  const hasValidTip    = tErr === null;
  const hasValidPeople = !pErr;

  if (!hasValidBill || !hasValidTip || !hasValidPeople) {
    renderPlaceholder();
    return;
  }

  const bill       = parseFloat(billVal);
  const tipPct     = tipVal !== '' ? parseFloat(tipVal) : 0;
  const people     = parseInt(peopleVal, 10);
  const tipAmount  = bill * (tipPct / 100);
  const grandTotal = bill + tipAmount;
  const perPerson  = ceilTwoDP(grandTotal / people);

  renderResults({ bill, tipPct, tipAmount, grandTotal, perPerson, people });
}

/* ── Set active preset button ── */
function setActivePreset(val) {
  state.activePreset = val;
  presetBtns.forEach(btn => {
    const isActive = btn.dataset.tip === String(val);
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });
}

/* ── Event listeners ── */

// Bill input
billInput.addEventListener('input', () => {
  state.bill = billInput.value.trim();
  compute();
});

// Tip input (custom)
tipInput.addEventListener('input', () => {
  state.tip = tipInput.value.trim();
  // Deactivate preset if user types a different value
  if (state.activePreset !== null && state.tip !== String(state.activePreset)) {
    setActivePreset(null);
  }
  compute();
});

// People input
peopleInput.addEventListener('input', () => {
  state.people = peopleInput.value;
  compute();
});

// Block decimals in people field
peopleInput.addEventListener('keydown', (e) => {
  if (['.', ',', 'e', 'E', '+', '-'].includes(e.key)) e.preventDefault();
});

// Stepper: decrease
peopleDec.addEventListener('click', () => {
  const current = parseInt(peopleInput.value, 10) || 1;
  const next    = Math.max(1, current - 1);
  peopleInput.value = next;
  state.people = next;
  compute();
});

// Stepper: increase
peopleInc.addEventListener('click', () => {
  const current = parseInt(peopleInput.value, 10) || 1;
  const next    = Math.min(999, current + 1);
  peopleInput.value = next;
  state.people = next;
  compute();
});

// Preset tip buttons
presetBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const val = btn.dataset.tip;
    setActivePreset(parseInt(val, 10));
    tipInput.value = val;
    state.tip = val;
    compute();
  });
});

// Reset button
resetBtn.addEventListener('click', () => {
  state.bill        = '';
  state.tip         = '';
  state.people      = 1;
  state.activePreset = null;

  billInput.value   = '';
  tipInput.value    = '';
  peopleInput.value = '1';

  setActivePreset(null);
  clearError(billError, billInput);
  clearError(tipError, tipInput);
  clearError(peopleError, peopleInput);

  renderPlaceholder();
  billInput.focus();
});

// Paste sanitizer — strips currency symbols, commas, spaces
[billInput, tipInput].forEach(input => {
  input.addEventListener('paste', (e) => {
    e.preventDefault();
    const pasted = (e.clipboardData || window.clipboardData).getData('text');
    // Keep only digits and a single decimal point
    const clean = pasted
      .replace(/[^0-9.]/g, '')
      .replace(/(\..*?)\..*/g, '$1');
    input.value = clean;
    input.dispatchEvent(new Event('input'));
  });
});

// Enter key moves focus between fields
billInput.addEventListener('keydown',   e => { if (e.key === 'Enter') tipInput.focus(); });
tipInput.addEventListener('keydown',    e => { if (e.key === 'Enter') peopleInput.focus(); });

/* ── Init ── */
compute();

'use strict';

const el = id => document.getElementById(id);
const storageKey = 'ch-quellensteuer.language';
const stateKey = 'ch-quellensteuer.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  canton: 'ZH',
  tariff: 'A',
  children: 0,
  church: false,
  grossChf: 96000,
  monthsInCH: 12
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatChfNum(amount) {
  const n = Math.round(Math.abs(amount));
  const str = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  return amount < 0 ? '−' + str : str;
}

function formatChf(amount) {
  return (amount < 0 ? '−CHF ' : 'CHF ') + formatChfNum(Math.abs(amount));
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  el('cantonNameZH').textContent = code === 'de' ? 'Zürich' : 'Zurich';
  el('cantonNameGE').textContent = code === 'de' ? 'Genf' : 'Geneva';
  el('cantonNameVD').textContent = code === 'de' ? 'Waadt' : 'Vaud';
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'ch-quellensteuer', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(comparison) {
  const svg = el('cantonSvg');
  if (!svg) return;
  const W = 640;
  const H = 232;
  const pad = { top: 14, right: 118, bottom: 14, left: 108 };
  const plotW = W - pad.left - pad.right;
  const rows = comparison.all;
  const rowH = (H - pad.top - pad.bottom) / rows.length;
  const maxTax = Math.max(1000, ...rows.map(r => r.taxForPeriod));
  const code = currentLang();
  const nodes = [];

  rows.forEach((item, idx) => {
    const yCenter = pad.top + rowH * (idx + 0.5);
    const barH = Math.min(22, rowH * 0.62);
    const barY = yCenter - barH / 2;
    const isActive = item.canton === comparison.config.canton;
    const barW = Math.max(4, (item.taxForPeriod / maxTax) * plotW);

    const group = svgEl('g', {
      'data-pick-canton': item.canton,
      role: 'button',
      tabindex: '0',
      'aria-label': item.canton + ' ' + formatChf(item.taxForPeriod)
    });

    if (isActive) {
      group.append(svgEl('rect', {
        x: 6, y: yCenter - rowH * 0.44, width: W - 12, height: rowH * 0.88,
        rx: 8, fill: '#e6eee9'
      }));
    }

    const cantonLabel = item.canton + ' · ' + (code === 'de' ? item.nameDe : item.nameEn);
    group.append(svgEl('text', {
      x: pad.left - 10, y: yCenter + 4,
      'text-anchor': 'end',
      fill: isActive ? '#252f28' : '#5b665e',
      'font-size': 12,
      'font-weight': isActive ? 700 : 500
    }, cantonLabel));

    group.append(svgEl('rect', {
      x: pad.left, y: barY, width: plotW, height: barH,
      rx: 5, fill: isActive ? '#d8e3dc' : '#ebe8dd'
    }));

    group.append(svgEl('rect', {
      x: pad.left, y: barY, width: barW, height: barH,
      rx: 5, fill: isActive ? '#2f5746' : '#96a199'
    }));

    const valueText = formatChf(item.taxForPeriod) + ' (' + item.effectiveRate.toFixed(1) + '%)';
    group.append(svgEl('text', {
      x: pad.left + plotW + 10, y: yCenter + 4,
      'text-anchor': 'start',
      fill: isActive ? '#2f5746' : '#252f28',
      'font-size': 11.5,
      'font-weight': isActive ? 700 : 500
    }, valueText));

    nodes.push(group);
  });

  svg.replaceChildren(...nodes);
}

function novMessageText(result, t) {
  if (result.novHeadroom === 0) return t.novExact;
  if (result.novHeadroom > 0) return t.novHeadroomLeft.replace('{amt}', formatChfNum(result.novHeadroom));
  return t.novOverBy.replace('{amt}', formatChfNum(Math.abs(result.novHeadroom)));
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = compareCantons(state);
  state = result.config;
  const sel = result.selected;

  // Hero card
  const pill = el('novPill');
  const pillMap = {
    below: t.novBelow,
    near: t.novNear,
    mandatory: t.novMandatory
  };
  pill.dataset.status = result.novStatus;
  pill.textContent = pillMap[result.novStatus];

  el('qstAnnualValue').textContent = formatChf(sel.taxForPeriod);
  el('qstMonthlyValue').textContent = formatChf(sel.taxMonthly) + ' ' + t.perMonthUnit;
  el('qstRateValue').textContent = `${sel.effectiveRate.toFixed(1)}% · ${sel.canton} · ${result.tariffCode}`;

  el('novStatusText').textContent = novMessageText(result, t);
  const fill = el('novBarFill');
  fill.dataset.status = result.novStatus;
  const pct = Math.min(100, Math.max(2, (result.annualizedGross / 180000) * 100));
  fill.style.width = pct.toFixed(1) + '%';
  el('novAnnualizedNote').textContent = t.novAnnualizedNote
    .replace('{m}', String(state.monthsInCH))
    .replace('{ann}', formatChfNum(result.annualizedGross));

  // Canton & Tariff segmented states
  for (const btn of document.querySelectorAll('[data-canton]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.canton === state.canton));
  }
  for (const btn of document.querySelectorAll('[data-tariff]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.tariff === state.tariff));
  }
  for (const btn of document.querySelectorAll('[data-children]')) {
    const c = Number(btn.dataset.children);
    btn.setAttribute('aria-pressed', String(c === state.children));
    btn.disabled = (state.tariff === 'A' && c > 0) || (state.tariff === 'H' && c === 0);
  }
  for (const btn of document.querySelectorAll('[data-church]')) {
    const ch = btn.dataset.church === 'true';
    btn.setAttribute('aria-pressed', String(ch === state.church));
  }
  for (const btn of document.querySelectorAll('[data-months]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.months) === state.monthsInCH));
  }

  // Numeric inputs sync
  const grossInput = el('grossInput');
  if (document.activeElement !== grossInput) grossInput.value = String(state.grossChf);
  el('grossRange').value = String(Math.min(240000, Math.max(24000, state.grossChf)));
  el('grossEquiv').textContent = t.grossEquiv
    .replace('{monthly}', formatChfNum(Math.round(state.grossChf / state.monthsInCH)))
    .replace('{ann}', formatChfNum(result.annualizedGross));

  // Chart & breakdown
  el('chartSubtitle').textContent = t.chartSubtitle.replace('{code}', result.tariffCode);
  el('bdAnnualized').textContent = formatChf(result.annualizedGross);
  el('bdLowestLabel').textContent = t.bdLowest.replace('{canton}', result.lowest.canton);
  el('bdLowest').textContent = formatChf(result.lowest.taxForPeriod);

  const delta = sel.taxForPeriod - result.lowest.taxForPeriod;
  el('bdDelta').textContent = delta <= 0
    ? t.bdIsLowest
    : t.bdExtraVsLowest.replace('{amt}', formatChfNum(delta)).replace('{canton}', result.lowest.canton);

  renderChart(result);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-canton]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, canton: btn.dataset.canton });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-tariff]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, tariff: btn.dataset.tariff });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-children]')) {
  btn.onclick = () => {
    if (btn.disabled) return;
    state = normalizeConfig({ ...state, children: Number(btn.dataset.children) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-church]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, church: btn.dataset.church === 'true' });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-months]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, monthsInCH: Number(btn.dataset.months) });
    saveState();
    render();
  };
}

function updateGross(next) {
  state = normalizeConfig({ ...state, grossChf: next });
  saveState();
  render();
}

el('grossDown').onclick = () => updateGross(state.grossChf - 5000);
el('grossUp').onclick = () => updateGross(state.grossChf + 5000);
el('grossInput').oninput = () => {
  const v = Number(el('grossInput').value);
  if (Number.isFinite(v) && v >= 12000) updateGross(v);
};
el('grossInput').onblur = () => { el('grossInput').value = String(state.grossChf); };
el('grossRange').oninput = () => updateGross(Number(el('grossRange').value));

// Click a canton bar directly in the SVG chart
el('cantonSvg').addEventListener('click', event => {
  const target = event.target?.closest?.('[data-pick-canton]');
  const code = target?.getAttribute?.('data-pick-canton');
  if (code) {
    state = normalizeConfig({ ...state, canton: code });
    saveState();
    render();
  }
});

el('cantonSvg').addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const target = event.target?.closest?.('[data-pick-canton]');
  const code = target?.getAttribute?.('data-pick-canton');
  if (code) {
    event.preventDefault();
    state = normalizeConfig({ ...state, canton: code });
    saveState();
    render();
  }
});

el('shareBtn').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = compareCantons(state);
  const sel = res.selected;
  const novDesc = res.novMandatory ? t.novMandatory : novMessageText(res, t);
  const text = t.summaryTemplate
    .replace('{canton}', sel.canton)
    .replace('{code}', res.tariffCode)
    .replace('{gross}', formatChfNum(state.grossChf))
    .replace('{months}', String(state.monthsInCH))
    .replace('{ann}', formatChfNum(res.annualizedGross))
    .replace('{tax}', formatChfNum(sel.taxForPeriod))
    .replace('{rate}', sel.effectiveRate.toFixed(1))
    .replace('{monthly}', formatChfNum(sel.taxMonthly))
    .replace('{nov}', novDesc)
    .replace('{lowestCanton}', res.lowest.canton)
    .replace('{lowestTax}', formatChfNum(res.lowest.taxForPeriod));

  if (navigator.share && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: t.shareTitle, text });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.chQuellensteuerCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('ch-quellensteuer: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "ch-quellensteuer-nov-2026",
    region: "CH",
    taxYear: 2026,
    effectiveFrom: "2021-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Eidgenössische Steuerverwaltung (ESTV) & Kantonales Steueramt — DBG Art. 89 / Art. 89a / StHG Art. 33a / QStV Art. 9",
    officialUrl: "https://www.estv.admin.ch/estv/de/home/direkte-bundessteuer/fachinformationen-dbst/quellensteuer.html",
    currency: "CHF",
    timeZone: "Europe/Zurich"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'ch-quellensteuer-state-v2',
    mirrorV2: 'ch-quellensteuer-mirror-v2',
    optIn: 'ch-quellensteuer-optin-v2',
    optInGen: 'ch-quellensteuer-optingen-v2',
    lang: 'ch-quellensteuer-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "grossAnnualIncomeChf": "100000.00",
  "monthsInCH": "12",
  "withheldQuellensteuerChf": "10000.00",
  "ordinaryAssessedTaxChf": "8500.00",
  "taxYear": "2026"
});

  const PRESETS = Object.freeze({
  "voluntaryRefund": {
    "grossAnnualIncomeChf": "100000.00",
    "monthsInCH": "12",
    "withheldQuellensteuerChf": "10000.00",
    "ordinaryAssessedTaxChf": "8500.00",
    "taxYear": "2026"
  },
  "exactThreshold120k": {
    "grossAnnualIncomeChf": "120000.00",
    "monthsInCH": "12",
    "withheldQuellensteuerChf": "13440.00",
    "ordinaryAssessedTaxChf": "12000.00",
    "taxYear": "2026"
  },
  "mandatoryNovBalance": {
    "grossAnnualIncomeChf": "150000.00",
    "monthsInCH": "12",
    "withheldQuellensteuerChf": "18000.00",
    "ordinaryAssessedTaxChf": "20000.00",
    "taxYear": "2026"
  },
  "partialYear6m": {
    "grossAnnualIncomeChf": "65000.00",
    "monthsInCH": "6",
    "withheldQuellensteuerChf": "7200.00",
    "ordinaryAssessedTaxChf": "6500.00",
    "taxYear": "2026"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeChQuellensteuer: evaluate,
    evaluateRuntimeWithDrafts
  });
});

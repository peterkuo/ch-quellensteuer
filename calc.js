'use strict';

// Swiss Quellensteuer (Withholding Tax) 2025-2026 Estimation Model
// Covers 6 major cantons (ZH, GE, ZG, BS, BE, VD), tariff codes (A, B, C, H),
// children (0-3+), church tax (N/Y), and the federal CHF 120,000 NOV threshold (Art. 89 DBG).

const NOV_THRESHOLD = 120000;
const NOV_NEAR_THRESHOLD = 105000;

const CANTON_LIST = ['ZG', 'ZH', 'BS', 'GE', 'VD', 'BE'];
const TARIFF_LIST = ['A', 'B', 'C', 'H'];

const ANCHOR_GROSS = [0, 24000, 36000, 48000, 60000, 72000, 96000, 120000, 150000, 200000, 300000];

// Representative 2025-2026 ESTV / cantonal effective rates (%) for Tariff A0N (single, no children, no church tax).
const CANTONS = {
  ZG: {
    code: 'ZG',
    nameEn: 'Zug',
    nameDe: 'Zug',
    churchRateMultiplier: 0.075,
    a0nRates: [0, 0.4, 1.2, 2.2, 2.9, 3.5, 4.5, 6.0, 7.8, 10.2, 13.5]
  },
  ZH: {
    code: 'ZH',
    nameEn: 'Zurich',
    nameDe: 'Zürich',
    churchRateMultiplier: 0.085,
    a0nRates: [0, 0.6, 2.2, 4.0, 5.5, 7.2, 8.8, 11.2, 13.6, 16.8, 21.0]
  },
  BS: {
    code: 'BS',
    nameEn: 'Basel-Stadt',
    nameDe: 'Basel-Stadt',
    churchRateMultiplier: 0.08,
    a0nRates: [0, 0.8, 2.6, 4.6, 6.2, 7.5, 10.5, 13.0, 15.6, 18.8, 22.8]
  },
  GE: {
    code: 'GE',
    nameEn: 'Geneva',
    nameDe: 'Genf',
    // Geneva does not levy mandatory church tax through Quellensteuer withholding.
    churchRateMultiplier: 0,
    a0nRates: [0, 0.5, 2.3, 4.8, 6.8, 8.5, 12.8, 16.0, 19.5, 23.5, 28.0]
  },
  VD: {
    code: 'VD',
    nameEn: 'Vaud',
    nameDe: 'Waadt',
    churchRateMultiplier: 0.06,
    a0nRates: [0, 0.8, 2.8, 5.0, 7.0, 8.8, 13.2, 16.4, 19.2, 22.6, 26.5]
  },
  BE: {
    code: 'BE',
    nameEn: 'Bern',
    nameDe: 'Bern',
    churchRateMultiplier: 0.095,
    a0nRates: [0, 1.0, 3.3, 5.8, 7.8, 9.6, 14.2, 17.8, 20.6, 24.0, 27.8]
  }
};

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(raw = {}) {
  const canton = CANTON_LIST.includes(raw.canton) ? raw.canton : 'ZH';
  const tariff = TARIFF_LIST.includes(raw.tariff) ? raw.tariff : 'A';
  let children = Number.isFinite(Number(raw.children)) ? clamp(Math.round(Number(raw.children)), 0, 3) : 0;
  if (tariff === 'A') children = 0;
  else if (tariff === 'H') children = Math.max(1, children);
  const church = Boolean(raw.church);
  const grossChf = Number.isFinite(Number(raw.grossChf))
    ? clamp(Math.round(Number(raw.grossChf)), 12000, 500000)
    : 96000;
  const monthsInCH = Number.isFinite(Number(raw.monthsInCH))
    ? clamp(Math.round(Number(raw.monthsInCH)), 1, 12)
    : 12;

  return {
    canton,
    tariff,
    children,
    church,
    grossChf,
    monthsInCH
  };
}

function tariffCodeOf(config) {
  const cfg = normalizeConfig(config);
  const suffix = cfg.church ? 'Y' : 'N';
  return `${cfg.tariff}${cfg.children}${suffix}`;
}

function interpolateRate(anchors, rates, gross) {
  if (gross <= anchors[0]) return rates[0];
  const last = anchors.length - 1;
  if (gross >= anchors[last]) {
    const slope = (rates[last] - rates[last - 1]) / (anchors[last] - anchors[last - 1]);
    return Math.min(36, rates[last] + slope * (gross - anchors[last]) * 0.65);
  }
  for (let i = 1; i < anchors.length; i++) {
    if (gross <= anchors[i]) {
      const span = anchors[i] - anchors[i - 1];
      const t = (gross - anchors[i - 1]) / span;
      return rates[i - 1] + t * (rates[i] - rates[i - 1]);
    }
  }
  return rates[last];
}

function evaluateCanton(cantonCode, rawConfig = {}) {
  const cfg = normalizeConfig({ ...rawConfig, canton: cantonCode });
  const info = CANTONS[cfg.canton];
  const annualizedGross = Math.round((cfg.grossChf * 12) / cfg.monthsInCH);

  // Base A0N effective rate is determined by the annualized salary level.
  const baseA0N = interpolateRate(ANCHOR_GROSS, info.a0nRates, annualizedGross);

  let rate = baseA0N;
  if (cfg.tariff === 'B') {
    // Married sole earner: household splitting & married deduction relief.
    rate = Math.max(0, baseA0N * 0.62 - 0.9);
  } else if (cfg.tariff === 'C') {
    // Married dual earner: assumed partner income lifts progression at higher salaries.
    const cFactor = 0.90 + 0.14 * clamp((annualizedGross - 60000) / 140000, 0, 1);
    rate = Math.max(0, baseA0N * cFactor);
  } else if (cfg.tariff === 'H') {
    // Single parent with dependent children in household.
    rate = Math.max(0, baseA0N * 0.60 - 1.1);
  }

  // Child allowance reduction (applicable to B, C, H).
  if (cfg.children > 0 && cfg.tariff !== 'A') {
    const perChild = cfg.tariff === 'C' ? 1.05 : 1.35;
    rate = Math.max(0, rate - cfg.children * perChild);
  }

  // Church tax surcharge (Y), when applicable in the canton and base tax > 0.
  if (cfg.church && info.churchRateMultiplier > 0 && rate > 0) {
    rate = rate * (1 + info.churchRateMultiplier) + 0.25;
  }

  const effectiveRate = Math.round(rate * 100) / 100;
  const taxForPeriod = Math.round((cfg.grossChf * effectiveRate) / 100);
  const taxAnnualized = Math.round((annualizedGross * effectiveRate) / 100);
  const taxMonthly = Math.round(taxForPeriod / cfg.monthsInCH);

  const novMandatory = annualizedGross >= NOV_THRESHOLD;
  const novHeadroom = NOV_THRESHOLD - annualizedGross;
  const novStatus = novMandatory
    ? 'mandatory'
    : annualizedGross >= NOV_NEAR_THRESHOLD
      ? 'near'
      : 'below';

  return {
    canton: cfg.canton,
    nameEn: info.nameEn,
    nameDe: info.nameDe,
    tariffCode: tariffCodeOf(cfg),
    grossChf: cfg.grossChf,
    monthsInCH: cfg.monthsInCH,
    annualizedGross,
    effectiveRate,
    taxForPeriod,
    taxAnnualized,
    taxMonthly,
    netForPeriod: cfg.grossChf - taxForPeriod,
    novMandatory,
    novStatus,
    novHeadroom
  };
}

function compareCantons(rawConfig = {}) {
  const cfg = normalizeConfig(rawConfig);
  const all = CANTON_LIST.map(code => evaluateCanton(code, cfg))
    .sort((a, b) => a.taxForPeriod - b.taxForPeriod || a.canton.localeCompare(b.canton));
  const selected = all.find(item => item.canton === cfg.canton) || all[0];
  const lowest = all[0];
  const highest = all[all.length - 1];

  return {
    config: cfg,
    tariffCode: tariffCodeOf(cfg),
    selected,
    all,
    lowest,
    highest,
    annualizedGross: selected.annualizedGross,
    novMandatory: selected.novMandatory,
    novStatus: selected.novStatus,
    novHeadroom: selected.novHeadroom
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    NOV_THRESHOLD,
    NOV_NEAR_THRESHOLD,
    CANTON_LIST,
    TARIFF_LIST,
    CANTONS,
    normalizeConfig,
    tariffCodeOf,
    evaluateCanton,
    compareCantons
  };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  const rel = read('version.js').match(/RELEASE\s*=\s*'([^']+)'/)?.[1];
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, rel);
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="de"[^>]*\bdata-region="CH"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msDiffVal"/);
  assert.match(html, /id="msGrossVal"/);
  assert.match(html, /id="msNovVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('5-language de + fr + it + en + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const langs = ['de', 'fr', 'it', 'en', 'zh-TW'];
  const baseKeys = Object.keys(messages.de).sort();
  for (const l of langs) {
    assert.deepStrictEqual(Object.keys(messages[l]).sort(), baseKeys, `Key mismatch in ${l}`);
  }
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    for (const l of langs) assert.ok(messages[l][field], `Missing ${l}.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel', 'fixedVersion']) {
    for (const l of langs) assert.ok(messages[l][k], `missing key ${l}.${k}`);
  }
});

test('All 34 independent-hand-calculation Oracles match BOTH computeChQuellensteuer AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeChQuellensteuer(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Strict > CHF 120,000 NOV threshold (T1-URGENT) and dual-layer input validation', () => {
  const engine = createCalculatorEngine(descriptor);

  // T1-URGENT regression guard: exact CHF 120,000.00 is NOT mandatory; 120,000.01 IS mandatory
  assert.equal(calc.computeChQuellensteuer({ ...BASE_DEFAULTS, grossAnnualIncomeChf: '120000.00' }).mandatoryNov, false);
  assert.equal(calc.computeChQuellensteuer({ ...BASE_DEFAULTS, grossAnnualIncomeChf: '120000.01' }).mandatoryNov, true);
  assert.equal(calc.computeChQuellensteuer({ ...BASE_DEFAULTS, grossAnnualIncomeChf: '120001.00' }).mandatoryNov, true);

  const badCases = [
    [{ ...BASE_DEFAULTS, grossAnnualIncomeChf: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, grossAnnualIncomeChf: '10000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, grossAnnualIncomeChf: "120'000.00" }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, grossAnnualIncomeChf: '100000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthsInCH: '0' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthsInCH: '13' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthsInCH: '6.5' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, withheldQuellensteuerChf: '-0.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, withheldQuellensteuerChf: '5000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, ordinaryAssessedTaxChf: '-0.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, ordinaryAssessedTaxChf: '5000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, taxYear: '2024' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2020-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeChQuellensteuer(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('ch-quellensteuer', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/ch-quellensteuer/');
  assert.equal(shell.getCleanShareUrl('ch-quellensteuer', { protocol: 'https:', origin: 'https://example.test', pathname: '/ch-quellensteuer/' }), 'https://example.test/ch-quellensteuer/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, taxYear: '2020' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeChQuellensteuer(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});

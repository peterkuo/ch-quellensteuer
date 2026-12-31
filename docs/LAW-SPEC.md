# LAW-SPEC: Switzerland Quellensteuer & Mandatory NOV (CHF 120,000 Threshold) (`ch-quellensteuer`)

## 1. Metadata & Effective Window
- **App Slug**: `ch-quellensteuer`
- **Jurisdiction**: Switzerland (CH — ESTV & Cantonal Tax Authorities)
- **Statute / Scheme**: DBG Art. 89 / StHG Art. 33a — Mandatory Subsequent Ordinary Assessment (Pflicht-NOV > CHF 120,000 Gross Annual Income) & Voluntary NOV Application Deadline (31 March of Following Year)
- **Active Law Window**: `2021-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: CHF; rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Eidgenössische Steuerverwaltung (ESTV / Admin.ch) | Quellensteuer & Nachträgliche Ordentliche Veranlagung (NOV — Pflichtgrenze CHF 120'000, Antragsfrist 31. März) | https://www.estv.admin.ch/estv/de/home/direkte-bundessteuer/fachinformationen-dbst/quellensteuer.html |
| S2 | Kantonales Steueramt Zürich (ZH.ch) | Nachträgliche Ordentliche Veranlagung (Pflicht-NOV > CHF 120'000 & Freiwillige NOV bis 31. März) | https://www.zh.ch/de/steuern-finanzen/steuern/quellensteuer/nachtraegliche-ordentliche-veranlagung.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossAnnualIncomeChf` | number | `>= 0` | `100000` | Gross annual employment income subject to Swiss Quellensteuer (`> 120,000` triggers mandatory NOV). |
| `withheldQuellensteuerChf` | number | `>= 0` | `10000` | Total Quellensteuer withheld by employer during the tax year. |
| `ordinaryAssessedTaxChf` | number | `>= 0` | `8500` | Estimated or assessed ordinary federal + cantonal + municipal tax under NOV. |

### 3.2 Core Statutory Constants (DBG / StHG, S1, S2)
1. **Mandatory NOV Threshold**: **`grossAnnualIncomeChf > CHF 120,000`** (`<= 120,000` -> voluntary NOV only).
2. **Voluntary NOV Forfeiture Deadline**: **31 March** of the following calendar year.
3. **NOV Settlement**: `novDifferenceChf = round2(ordinaryAssessedTaxChf - withheldQuellensteuerChf)` (negative = refund, positive = balance due).

### 3.3 Exact Calculation Algorithm
```text
mandatoryNov = (grossAnnualIncomeChf > 120000)
novDifferenceChf = round2(ordinaryAssessedTaxChf - withheldQuellensteuerChf)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Gross CHF 120,000 exact -> NOT mandatory NOV)**: `grossAnnualIncomeChf=120000, mandatoryNov=false` (S1).
2. **Case 2 (Gross CHF 120,001 > CHF 120,000 -> mandatory NOV triggered)**: `grossAnnualIncomeChf=120001, mandatoryNov=true` (S1).
3. **Case 3 (Gross CHF 90,000 -> voluntary NOV optional, deadline 31 March)**: `grossAnnualIncomeChf=90000, mandatoryNov=false, voluntaryDeadline=03-31` (S2).
4. **Case 4 (Withheld CHF 10,000 vs Ordinary CHF 8,500 -> refund -CHF 1,500.00)**: `withheldQuellensteuerChf=10000, ordinaryAssessedTaxChf=8500, novDifferenceChf=-1500` (S1).
5. **Case 5 (Withheld CHF 18,000 vs Ordinary CHF 20,000 -> balance due +CHF 2,000.00)**: `withheldQuellensteuerChf=18000, ordinaryAssessedTaxChf=20000, novDifferenceChf=2000` (S1).

## 5. Uncertainties & Open Questions
- Runtime discrepancy (`MISMATCH`, `HIGH`): `calc.js:154` checks `annualizedGross >= NOV_THRESHOLD` (`120000`) instead of strict `> 120000`, so Case 1 (`CHF 120,000` exact) erroneously returns `novMandatory: true` instead of `false`; additionally, the runtime omits NOV settlement calculation (`ordinaryAssessedTaxChf - withheldQuellensteuerChf` in Cases 4–5).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Switzerland Quellensteuer mandatory NOV threshold (>CHF 120,000), 31 March voluntary deadline, and NOV reconciliation across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B6 CH-DE | `implementation-bug` | MISMATCH (HIGH): calc.js:154 uses >= 120000 instead of > 120000 (failing Case 1) and omits NOV settlement reconciliation (Cases 4-5). | S1, S2 |

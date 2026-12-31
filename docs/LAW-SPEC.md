# LAW-SPEC: Switzerland Quellensteuer & Mandatory NOV (CHF 120,000 Threshold) (`ch-quellensteuer`)

## 1. Metadata & Effective Window
- **App Slug**: `ch-quellensteuer`
- **Jurisdiction**: Switzerland (CH — ESTV & Cantonal Tax Authorities)
- **Statute / Scheme**: DBG Art. 89 / Art. 89a / StHG Art. 33a / QStV Art. 9 — Mandatory Subsequent Ordinary Assessment (Pflicht-NOV > CHF 120,000 Annualized Gross Employment Income), Voluntary NOV Application Deadline (31 March of Following Year), and NOV Tax Settlement Reconciliation
- **Active Law Window**: `2021-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: CHF (Rappen, 1 CHF = 100 Rappen); rounded half-up to 2 decimal places (`HALF_UP`, `r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Eidgenössische Steuerverwaltung (ESTV / Admin.ch) | Quellensteuer & Nachträgliche Ordentliche Veranlagung (NOV — Pflichtgrenze > CHF 120'000, Antragsfrist 31. März) | https://www.estv.admin.ch/estv/de/home/direkte-bundessteuer/fachinformationen-dbst/quellensteuer.html |
| S2 | Kantonales Steueramt Zürich (ZH.ch) | Nachträgliche Ordentliche Veranlagung (Pflicht-NOV > CHF 120'000 & Freiwillige NOV bis 31. März) | https://www.zh.ch/de/steuern-finanzen/steuern/quellensteuer/nachtraegliche-ordentliche-veranlagung.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossAnnualIncomeChf` | money (CHF, 2dp) | `0.00` .. `10000000.00` | `100000.00` | Gross employment income earned in Switzerland during the tax year (ungrouped, non-negative, max 2 decimal places). |
| `monthsInCH` | integer | `1` .. `12` | `12` | Months of Swiss employment subject to Quellensteuer in the tax year; used to annualize gross income per QStV Art. 9 (`12` = full year). |
| `withheldQuellensteuerChf` | money (CHF, 2dp) | `0.00` .. `5000000.00` | `10000.00` | Total Quellensteuer withheld by employer(s) during the tax year. |
| `ordinaryAssessedTaxChf` | money (CHF, 2dp) | `0.00` .. `5000000.00` | `8500.00` | Estimated or assessed ordinary federal + cantonal + municipal tax under NOV. |
| `taxYear` | enum | `2026`, `2025` | `2026` | Tax year for determining the statutory 31 March forfeiture deadline of the following calendar year (`taxYear + 1`). |

### 3.2 Core Statutory Constants (DBG / StHG / QStV, S1, S2)
1. **Mandatory NOV Threshold**: **`annualizedGrossChf > CHF 120,000.00`** (strict greater-than `12000000` Rappen; `<= CHF 120,000.00` -> voluntary NOV only).
2. **Partial-Year Annualization (QStV Art. 9)**: `annualizedGrossChf = round2(grossAnnualIncomeChf * 12 / monthsInCH)` (equals `grossAnnualIncomeChf` when `monthsInCH = 12`).
3. **Voluntary NOV Forfeiture Deadline**: **31 March** (`03-31`) of `voluntaryDeadlineYear = taxYear + 1` (non-extendable statutory forfeiture deadline, Verwirkungsfrist).
4. **NOV Settlement**: `novDifferenceChf = round2(ordinaryAssessedTaxChf - withheldQuellensteuerChf)` (negative = refund, positive = balance due).

### 3.3 Exact Calculation Algorithm
```text
annualizedGrossChf       = mulDivRound(grossAnnualIncomeChf, 12, monthsInCH, HALF_UP)
mandatoryNov             = (annualizedGrossChf > 120000.00)
novHeadroomChf           = 120000.00 - annualizedGrossChf
novDifferenceChf         = ordinaryAssessedTaxChf - withheldQuellensteuerChf
refundAmountChf          = max(0, withheldQuellensteuerChf - ordinaryAssessedTaxChf)
balanceDueChf            = max(0, ordinaryAssessedTaxChf - withheldQuellensteuerChf)
effectiveWithheldRateBps = grossAnnualIncomeChf > 0 ? mulDivRound(withheldQuellensteuerChf, 10000, grossAnnualIncomeChf, HALF_UP) : 0
effectiveOrdinaryRateBps = grossAnnualIncomeChf > 0 ? mulDivRound(ordinaryAssessedTaxChf, 10000, grossAnnualIncomeChf, HALF_UP) : 0
voluntaryDeadlineYear    = taxYear + 1   // 31 March (03-31) of following calendar year
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Gross CHF 120,000 exact -> NOT mandatory NOV)**: `grossAnnualIncomeChf=120000, monthsInCH=12 -> annualizedGrossChf=120000, mandatoryNov=false, novHeadroomChf=0` (S1).
2. **Case 2 (Gross CHF 120,001 > CHF 120,000 -> mandatory NOV triggered)**: `grossAnnualIncomeChf=120001, monthsInCH=12 -> annualizedGrossChf=120001, mandatoryNov=true, novHeadroomChf=-1` (S1).
3. **Case 3 (Gross CHF 90,000 -> voluntary NOV optional, deadline 31 March)**: `grossAnnualIncomeChf=90000, monthsInCH=12, taxYear=2026 -> annualizedGrossChf=90000, mandatoryNov=false, voluntaryDeadline=2027-03-31` (S2).
4. **Case 4 (Withheld CHF 10,000 vs Ordinary CHF 8,500 -> refund -CHF 1,500.00)**: `withheldQuellensteuerChf=10000, ordinaryAssessedTaxChf=8500 -> novDifferenceChf=-1500.00, refundAmountChf=1500.00, balanceDueChf=0.00` (S1).
5. **Case 5 (Withheld CHF 18,000 vs Ordinary CHF 20,000 -> balance due +CHF 2,000.00)**: `withheldQuellensteuerChf=18000, ordinaryAssessedTaxChf=20000 -> novDifferenceChf=2000.00, refundAmountChf=0.00, balanceDueChf=2000.00` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Switzerland Quellensteuer mandatory NOV threshold (>CHF 120,000), 31 March voluntary deadline, and NOV reconciliation across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B6 CH-DE | `implementation-bug` | MISMATCH (HIGH): calc.js:154 uses >= 120000 instead of > 120000 (failing Case 1) and omits NOV settlement reconciliation (Cases 4-5). | S1, S2 |
| 2026-12-31 | T1-URGENT Upgrade (v1.2) | `verified-enacted-in-force` | Fixed strict > CHF 120,000.00 mandatory NOV threshold, added full NOV settlement reconciliation (refund / balance due), and upgraded to calculator-kit v1.2 single-engine descriptor with 34 independent Oracles. | S1, S2 |

# HANDOFF — ch-quellensteuer

- **Status**: `PUBLISHED_LEGACY_UPGRADED_V1_2` (`T1-URGENT #15` — fixed strict `> CHF 120,000` NOV threshold & NOV settlement reconciliation, upgraded to `calculator-kit v1.2` / `v003`)
- **Updated**: `2026-12-31`
- **Shell**: `calculator-kit v1.1.0` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: [docs/LAW-SPEC.md](LAW-SPEC.md) — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: [tools/test-profile.json](../tools/test-profile.json) (`R219 confirmed v003`)
- **Hard Gates**: All 8/8 gates verified via `run-all-gates.mjs ch-quellensteuer`
- **Independent Jury 2.2 Audit**: `PASS` — Round 2 **96 / 100** (0 P0, 0 P1, 0 P2; Round 1 P1 mobile summary strip truncation + 2 P2s resolved without touching locked shell CSS)

## Summary of Statutory Fix & Upgrade
- Fixed `DBG Art. 89 / StHG Art. 33a` mandatory NOV threshold from `>= 120000` to strict `> 120000` (`CHF 120,000.00` exact is NOT mandatory NOV; `CHF 120,000.01+` triggers mandatory NOV).
- Added `QStV Art. 9` partial-year annualization (`monthsInCH` 1–12), `31 March` following-year voluntary NOV forfeiture deadline (`taxYear` 2025/2026), and full NOV settlement reconciliation (`novDifferenceChf = ordinaryAssessedTaxChf - withheldQuellensteuerChf`, refund vs. balance due).
- Upgraded to `calculator-kit v1.2` single-engine descriptor (`tools/calculator-kit/descriptor.json` -> `calc-descriptor.js` + `calc.js`) with 34 independent hand-calculated Oracles and 5-language UI (`de`, `fr`, `it`, `en`, `zh-TW`).

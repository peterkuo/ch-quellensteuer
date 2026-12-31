'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ch-quellensteuer",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CH",
    "jurisdiction": "Switzerland (ESTV & Cantonal Tax Authorities)",
    "taxYear": 2026,
    "effectiveFrom": "2021-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Eidgenössische Steuerverwaltung (ESTV) & Kantonales Steueramt — DBG Art. 89 / Art. 89a / StHG Art. 33a / QStV Art. 9",
    "officialUrl": "https://www.estv.admin.ch/estv/de/home/direkte-bundessteuer/fachinformationen-dbst/quellensteuer.html",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Zurich",
    "sources": [
      "ESTV (estv.admin.ch) — Quellensteuer & Nachträgliche Ordentliche Veranlagung (NOV): Mandatory NOV strictly > CHF 120,000 annualized gross employment income (DBG Art. 89), voluntary NOV application forfeiture deadline 31 March of the following year.",
      "Kantonales Steueramt Zürich (zh.ch) — Nachträgliche Ordentliche Veranlagung (Pflicht-NOV > CHF 120,000, Freiwillige NOV bis 31. März, NOV settlement ordinary tax minus withheld Quellensteuer)."
    ],
    "exclusions": [
      "Does not replace official cantonal/municipal ordinary tax calculators or ESTV tariff tables (A/B/C/H) for computing exact cantonal Quellensteuer withholding.",
      "Does not model non-employment mandatory NOV triggers (e.g., cantonal wealth or non-withheld secondary income thresholds) or quasi-resident (90% Swiss income) eligibility for cross-border commuters."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact BigInt Swiss Rappen (CHF 1.00 = 100 Rappen) rounded half-up (HALF_UP) to 2 decimal places.",
      "Partial-year Swiss employment is annualized per QStV Art. 9 (grossAnnualIncomeChf * 12 / monthsInCH) before testing the strict > CHF 120,000.00 mandatory NOV threshold."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ch-quellensteuer-nov-2026",
      "from": "2021-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ch2026"
    }
  ],
  "format": {
    "currency": "CHF",
    "moneyDigits": 2,
    "decimal": ".",
    "group": "'",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "grossAnnualIncomeChf",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "100000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthsInCH",
      "type": "integer",
      "min": "1",
      "max": "12",
      "default": "12",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "withheldQuellensteuerChf",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "10000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "ordinaryAssessedTaxChf",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "8500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "taxYear",
      "type": "enum",
      "options": [
        "2026",
        "2025"
      ],
      "default": "2026",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "ch2026": {
      "zero": "0",
      "one": "1",
      "twelve": "12",
      "tenThousand": "10000",
      "novThresholdRappen": "12000000",
      "validTaxYearTable": {
        "2025": "1",
        "2026": "1"
      },
      "deadlineYearTable": {
        "2025": "2026",
        "2026": "2027"
      }
    }
  },
  "nodes": [
    {
      "id": "guardGross",
      "op": "round.clamp",
      "args": [
        "$in.grossAnnualIncomeChf"
      ],
      "hardMin": "0",
      "hardMax": "1000000000",
      "errorField": "grossAnnualIncomeChf"
    },
    {
      "id": "guardMonths",
      "op": "round.clamp",
      "args": [
        "$in.monthsInCH"
      ],
      "hardMin": "1",
      "hardMax": "12",
      "errorField": "monthsInCH"
    },
    {
      "id": "guardWithheld",
      "op": "round.clamp",
      "args": [
        "$in.withheldQuellensteuerChf"
      ],
      "hardMin": "0",
      "hardMax": "500000000",
      "errorField": "withheldQuellensteuerChf"
    },
    {
      "id": "guardOrdinary",
      "op": "round.clamp",
      "args": [
        "$in.ordinaryAssessedTaxChf"
      ],
      "hardMin": "0",
      "hardMax": "500000000",
      "errorField": "ordinaryAssessedTaxChf"
    },
    {
      "id": "taxYearValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validTaxYearTable",
        "$in.taxYear"
      ]
    },
    {
      "id": "guardTaxYear",
      "op": "round.clamp",
      "args": [
        "$n.taxYearValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "taxYear"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "annualizedGrossChf",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossAnnualIncomeChf",
        "$p.twelve",
        "$in.monthsInCH"
      ],
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardGross",
        "$n.guardMonths"
      ]
    },
    {
      "id": "mandatoryNov",
      "op": "logic.gt",
      "args": [
        "$n.annualizedGrossChf",
        "$p.novThresholdRappen"
      ]
    },
    {
      "id": "novHeadroomChf",
      "op": "math.sub",
      "args": [
        "$p.novThresholdRappen",
        "$n.annualizedGrossChf"
      ]
    },
    {
      "id": "novDifferenceChf",
      "op": "math.sub",
      "args": [
        "$in.ordinaryAssessedTaxChf",
        "$in.withheldQuellensteuerChf"
      ],
      "requires": [
        "$n.guardOrdinary",
        "$n.guardWithheld"
      ]
    },
    {
      "id": "rawRefundChf",
      "op": "math.sub",
      "args": [
        "$in.withheldQuellensteuerChf",
        "$in.ordinaryAssessedTaxChf"
      ],
      "requires": [
        "$n.guardOrdinary",
        "$n.guardWithheld"
      ]
    },
    {
      "id": "refundAmountChf",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.rawRefundChf"
      ]
    },
    {
      "id": "balanceDueChf",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.novDifferenceChf"
      ]
    },
    {
      "id": "hasGross",
      "op": "logic.gt",
      "args": [
        "$in.grossAnnualIncomeChf",
        "$p.zero"
      ],
      "requires": [
        "$n.guardGross"
      ]
    },
    {
      "id": "safeGrossDenom",
      "op": "logic.if",
      "args": [
        "$n.hasGross",
        "$in.grossAnnualIncomeChf",
        "$p.one"
      ]
    },
    {
      "id": "rawWithheldRateBps",
      "op": "math.mulDivRound",
      "args": [
        "$in.withheldQuellensteuerChf",
        "$p.tenThousand",
        "$n.safeGrossDenom"
      ],
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardWithheld"
      ]
    },
    {
      "id": "effectiveWithheldRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasGross",
        "$n.rawWithheldRateBps",
        "$n.zeroVal"
      ]
    },
    {
      "id": "rawOrdinaryRateBps",
      "op": "math.mulDivRound",
      "args": [
        "$in.ordinaryAssessedTaxChf",
        "$p.tenThousand",
        "$n.safeGrossDenom"
      ],
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardOrdinary"
      ]
    },
    {
      "id": "effectiveOrdinaryRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasGross",
        "$n.rawOrdinaryRateBps",
        "$n.zeroVal"
      ]
    },
    {
      "id": "voluntaryDeadlineYearRaw",
      "op": "lookup.exact",
      "args": [
        "$p.deadlineYearTable",
        "$in.taxYear"
      ],
      "requires": [
        "$n.guardTaxYear"
      ]
    },
    {
      "id": "voluntaryDeadlineYear",
      "op": "math.add",
      "args": [
        "$n.voluntaryDeadlineYearRaw",
        "$p.zero"
      ]
    }
  ],
  "outputs": [
    {
      "id": "novDifferenceChf",
      "ref": "$n.novDifferenceChf",
      "type": "money",
      "primary": true
    },
    {
      "id": "annualizedGrossChf",
      "ref": "$n.annualizedGrossChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "mandatoryNov",
      "ref": "$n.mandatoryNov",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "novHeadroomChf",
      "ref": "$n.novHeadroomChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "refundAmountChf",
      "ref": "$n.refundAmountChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "balanceDueChf",
      "ref": "$n.balanceDueChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "effectiveWithheldRateBps",
      "ref": "$n.effectiveWithheldRateBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "effectiveOrdinaryRateBps",
      "ref": "$n.effectiveOrdinaryRateBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "voluntaryDeadlineYear",
      "ref": "$n.voluntaryDeadlineYear",
      "type": "integer",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));

'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "se-kvartspris",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "E",
    "B"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "SE",
    "jurisdiction": "SE-National",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Skatteverket · Energimarknadsinspektionen (Ei) · Ellevio",
    "officialUrl": "https://www.skatteverket.se/foretag/skatterochavdrag/punktskatter/energiskatter.4.18e1b10334ebe8bc80002320.html",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Stockholm",
    "sources": [
      "Skatteverket (2026-01-01, Budgetpropositionen 2026): Ordinarie energiskatt på el sänkt till 36,0 öre/kWh exkl. moms (45,0 öre/kWh inkl. 25 % moms); kommunbaserat Norrlandsavdrag −9,6 öre/kWh exkl. moms ger 26,4 öre/kWh exkl. moms (33,0 öre/kWh inkl. 25 % moms) i berättigade kommuner i norra Sverige (inkl. hela Jämtland, Örnsköldsvik, Ånge och Sollefteå i SE2 samt SE1 — valbart oberoende av elområde)",
      "Ellevio prislista elnät 2026 (två villamodeller): (1) Effektabonnemang 16–25 A (Ellevio jan–maj 2026 / svenska elnätsbolag med effekttariff): Fast avgift 395,00 kr/mån, Effektavgift 81,25 kr/kW/mån (snitt av månadens 3 högsta timtoppar, max 1 topp/dygn, kl. 22:00–06:00 räknas till 50 % / 0,5×), Överföringsavgift 7,00 öre/kWh; (2) Säkringsabonnemang utan effektavgift (Ellevio återinfört fr.o.m. 2026-06-01, ellevio-aterinfor-en-prismodell-utan-effektavgift): 16A 450 kr/mån, 20A 590 kr/mån, 25A 740 kr/mån + 26,00 öre/kWh överföringsavgift och 0,00 kr/kW effektavgift; Lägenhetsabonnemang 120 kr/mån + 26,00 öre/kWh (alla inkl. 25 % moms)",
      "Energimarknadsinspektionen (Ei) & Svenska kraftnät / Nord Pool (2025–2026): Övergång till 15-minuters tidsupplösning (kvartspris, 96 intervall/dygn) i elområdena SE1 (Luleå), SE2 (Sundsvall), SE3 (Stockholm) och SE4 (Malmö); 25 % moms på elhandel, elnät och energiskatt"
    ],
    "exclusions": [
      "Skiftprofilerna (−10 % / −20 % / −28 % spotrabatt samt 0,7× / 0,5× effekttoppsvikt) är illustrativa scenarioantaganden för lastflyttning kl. 22:00–06:00 — faktisk besparing beror på verkliga 15-minuters Nord Pool-kvartspriser samt elnätsbolagets effekttariffregel (max 1 topp per dygn). Energiskatt, fast avgift och rörlig överföringsavgift påverkas inte av nattflytt. Skattesatsen (ordinarie 36,0 öre vs kommunbaserat Norrlandsavdrag 26,4 öre) väljs oberoende av elområde SE1–SE4. Elhandelsbolagens eventuella fasta påslag, månadsavgift och elcertifikat ingår ej i spotpriset."
    ],
    "assumptions": [
      "Alla belopp beräknas exakt i svenska ören (0,01 SEK, BigInt HALF_UP) utan flyttal. 25 % moms (× 125 / 100) läggs på spotpris och energiskatt; elnätets tre delar (effektavgift, fast avgift, överföringsavgift) anges direkt inkl. 25 % moms enligt svensk konsumentprislista."
    ]
  },
  "ruleSets": [
    {
      "id": "se-kvartspris-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "se2026"
    }
  ],
  "format": {
    "currency": "SEK",
    "moneyDigits": 2,
    "decimal": ",",
    "group": " ",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "biddingZone",
      "type": "enum",
      "options": [
        "SE1",
        "SE2",
        "SE3",
        "SE4"
      ],
      "default": "SE3",
      "privacy": "public",
      "required": true
    },
    {
      "id": "taxRegion",
      "type": "enum",
      "options": [
        "standard",
        "north"
      ],
      "default": "standard",
      "privacy": "public",
      "required": true
    },
    {
      "id": "shiftProfile",
      "type": "enum",
      "options": [
        "light",
        "evNight",
        "evHeatNight"
      ],
      "default": "evNight",
      "privacy": "public",
      "required": true
    },
    {
      "id": "monthlyKwh",
      "type": "integer",
      "min": "0",
      "max": "15000",
      "default": "1200",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "spotOreNet",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "50000",
      "default": "92,00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "peakKw",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "500",
      "default": "7,0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "peakFeeKrKwGross",
      "type": "money",
      "min": "0",
      "max": "30000",
      "default": "81,25",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "fixedGridKrMoGross",
      "type": "money",
      "min": "0",
      "max": "300000",
      "default": "395,00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "gridTransferOreGross",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "10000",
      "default": "7,00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "se1-lulea-villa-ev",
      "kind": "synthetic",
      "values": {
        "biddingZone": "SE1",
        "taxRegion": "north",
        "shiftProfile": "evNight",
        "monthlyKwh": "1500",
        "spotOreNet": "48,00",
        "peakKw": "8,0",
        "peakFeeKrKwGross": "81,25",
        "fixedGridKrMoGross": "395,00",
        "gridTransferOreGross": "7,00"
      }
    },
    {
      "id": "se3-stockholm-villa-ev",
      "kind": "synthetic",
      "values": {
        "biddingZone": "SE3",
        "taxRegion": "standard",
        "shiftProfile": "evNight",
        "monthlyKwh": "1200",
        "spotOreNet": "92,00",
        "peakKw": "7,0",
        "peakFeeKrKwGross": "81,25",
        "fixedGridKrMoGross": "395,00",
        "gridTransferOreGross": "7,00"
      }
    },
    {
      "id": "se4-malmo-hp-ev",
      "kind": "synthetic",
      "values": {
        "biddingZone": "SE4",
        "taxRegion": "standard",
        "shiftProfile": "evHeatNight",
        "monthlyKwh": "1600",
        "spotOreNet": "124,00",
        "peakKw": "9,5",
        "peakFeeKrKwGross": "81,25",
        "fixedGridKrMoGross": "395,00",
        "gridTransferOreGross": "7,00"
      }
    },
    {
      "id": "se3-apartment-300",
      "kind": "synthetic",
      "values": {
        "biddingZone": "SE3",
        "taxRegion": "standard",
        "shiftProfile": "light",
        "monthlyKwh": "300",
        "spotOreNet": "92,00",
        "peakKw": "0,0",
        "peakFeeKrKwGross": "0,00",
        "fixedGridKrMoGross": "120,00",
        "gridTransferOreGross": "26,00"
      }
    },
    {
      "id": "se3-ellevio-jun2026-20a",
      "kind": "synthetic",
      "values": {
        "biddingZone": "SE3",
        "taxRegion": "standard",
        "shiftProfile": "evNight",
        "monthlyKwh": "1200",
        "spotOreNet": "92,00",
        "peakKw": "7,0",
        "peakFeeKrKwGross": "0,00",
        "fixedGridKrMoGross": "590,00",
        "gridTransferOreGross": "26,00"
      }
    }
  ],
  "params": {
    "se2026": {
      "maxMonthlyKwh": "15000",
      "maxSpotHunOre": "50000",
      "maxPeakTenthKw": "500",
      "maxPeakFeeOre": "30000",
      "maxFixedGridOre": "300000",
      "maxTransferHunOre": "10000",
      "vatFactorPct": "125",
      "taxRegionTable": {
        "standard": {
          "energiskattNetTenthOre": "360",
          "isNorrlandTax": "0"
        },
        "north": {
          "energiskattNetTenthOre": "264",
          "isNorrlandTax": "1"
        }
      },
      "shiftTable": {
        "light": {
          "spotFactorPct": "90",
          "spotDiscountPct": "10",
          "nightPeakFactorPct": "70"
        },
        "evNight": {
          "spotFactorPct": "80",
          "spotDiscountPct": "20",
          "nightPeakFactorPct": "50"
        },
        "evHeatNight": {
          "spotFactorPct": "72",
          "spotDiscountPct": "28",
          "nightPeakFactorPct": "50"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedKwh",
      "op": "round.clamp",
      "args": [
        "$in.monthlyKwh"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMonthlyKwh",
      "errorField": "monthlyKwh"
    },
    {
      "id": "checkedSpotHunOre",
      "op": "round.clamp",
      "args": [
        "$in.spotOreNet"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxSpotHunOre",
      "errorField": "spotOreNet"
    },
    {
      "id": "checkedPeakTenthKw",
      "op": "round.clamp",
      "args": [
        "$in.peakKw"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPeakTenthKw",
      "errorField": "peakKw"
    },
    {
      "id": "checkedPeakFeeOre",
      "op": "round.clamp",
      "args": [
        "$in.peakFeeKrKwGross"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPeakFeeOre",
      "errorField": "peakFeeKrKwGross"
    },
    {
      "id": "checkedFixedGridOre",
      "op": "round.clamp",
      "args": [
        "$in.fixedGridKrMoGross"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxFixedGridOre",
      "errorField": "fixedGridKrMoGross"
    },
    {
      "id": "checkedTransferHunOre",
      "op": "round.clamp",
      "args": [
        "$in.gridTransferOreGross"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxTransferHunOre",
      "errorField": "gridTransferOreGross"
    },
    {
      "id": "energiskattNetTenthOre",
      "op": "lookup.exact",
      "args": [
        "$p.taxRegionTable",
        "$in.taxRegion"
      ],
      "field": "energiskattNetTenthOre"
    },
    {
      "id": "isNorrlandTax",
      "op": "lookup.exact",
      "args": [
        "$p.taxRegionTable",
        "$in.taxRegion"
      ],
      "field": "isNorrlandTax"
    },
    {
      "id": "spotFactorPct",
      "op": "lookup.exact",
      "args": [
        "$p.shiftTable",
        "$in.shiftProfile"
      ],
      "field": "spotFactorPct"
    },
    {
      "id": "spotDiscountPct",
      "op": "lookup.exact",
      "args": [
        "$p.shiftTable",
        "$in.shiftProfile"
      ],
      "field": "spotDiscountPct"
    },
    {
      "id": "nightPeakFactorPct",
      "op": "lookup.exact",
      "args": [
        "$p.shiftTable",
        "$in.shiftProfile"
      ],
      "field": "nightPeakFactorPct"
    },
    {
      "id": "energiskattGrossTenthOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.energiskattNetTenthOre",
        "$p.vatFactorPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "unshiftedSpotNetHunTotal",
      "op": "math.mul",
      "args": [
        "$n.checkedKwh",
        "$n.checkedSpotHunOre"
      ]
    },
    {
      "id": "unshiftedSpotOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.unshiftedSpotNetHunTotal",
        "$p.vatFactorPct",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "shiftedSpotHunOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedSpotHunOre",
        "$n.spotFactorPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "shiftedSpotNetHunTotal",
      "op": "math.mul",
      "args": [
        "$n.checkedKwh",
        "$n.shiftedSpotHunOre"
      ]
    },
    {
      "id": "shiftedSpotOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.shiftedSpotNetHunTotal",
        "$p.vatFactorPct",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "energiskattGrossOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedKwh",
        "$n.energiskattGrossTenthOre",
        {
          "int": "10"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "gridTransferOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedKwh",
        "$n.checkedTransferHunOre",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "unshiftedPeakOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedPeakTenthKw",
        "$n.checkedPeakFeeOre",
        {
          "int": "10"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "shiftedPeakHunKw",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedPeakTenthKw",
        "$n.nightPeakFactorPct",
        {
          "int": "10"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "shiftedPeakOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.shiftedPeakHunKw",
        "$n.checkedPeakFeeOre",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "nonShiftableEnergyGridOre",
      "op": "math.add",
      "args": [
        "$n.energiskattGrossOre",
        "$n.gridTransferOre"
      ]
    },
    {
      "id": "nonShiftableTotalOre",
      "op": "math.add",
      "args": [
        "$n.nonShiftableEnergyGridOre",
        "$n.checkedFixedGridOre"
      ]
    },
    {
      "id": "unshiftedSpotPlusNonShiftOre",
      "op": "math.add",
      "args": [
        "$n.unshiftedSpotOre",
        "$n.nonShiftableTotalOre"
      ]
    },
    {
      "id": "unshiftedMonthlyOre",
      "op": "math.add",
      "args": [
        "$n.unshiftedSpotPlusNonShiftOre",
        "$n.unshiftedPeakOre"
      ]
    },
    {
      "id": "shiftedSpotPlusNonShiftOre",
      "op": "math.add",
      "args": [
        "$n.shiftedSpotOre",
        "$n.nonShiftableTotalOre"
      ]
    },
    {
      "id": "shiftedMonthlyOre",
      "op": "math.add",
      "args": [
        "$n.shiftedSpotPlusNonShiftOre",
        "$n.shiftedPeakOre"
      ]
    },
    {
      "id": "unshiftedAnnualOre",
      "op": "math.mul",
      "args": [
        "$n.unshiftedMonthlyOre",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "shiftedAnnualOre",
      "op": "math.mul",
      "args": [
        "$n.shiftedMonthlyOre",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "spotSavingsMonthlyOre",
      "op": "math.sub",
      "args": [
        "$n.unshiftedSpotOre",
        "$n.shiftedSpotOre"
      ]
    },
    {
      "id": "peakSavingsMonthlyOre",
      "op": "math.sub",
      "args": [
        "$n.unshiftedPeakOre",
        "$n.shiftedPeakOre"
      ]
    },
    {
      "id": "totalSavingsMonthlyOre",
      "op": "math.sub",
      "args": [
        "$n.unshiftedMonthlyOre",
        "$n.shiftedMonthlyOre"
      ]
    },
    {
      "id": "totalSavingsAnnualOre",
      "op": "math.mul",
      "args": [
        "$n.totalSavingsMonthlyOre",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "shiftedVatMonthlyOre",
      "op": "math.divRound",
      "args": [
        "$n.shiftedMonthlyOre",
        {
          "int": "5"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "energiskattGrossHunOre",
      "op": "math.mul",
      "args": [
        "$n.energiskattGrossTenthOre",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "fixedFloorGrossHunOre",
      "op": "math.add",
      "args": [
        "$n.energiskattGrossHunOre",
        "$n.checkedTransferHunOre"
      ]
    },
    {
      "id": "hasKwh",
      "op": "logic.gt",
      "args": [
        "$n.checkedKwh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeKwh",
      "op": "logic.if",
      "args": [
        "$n.hasKwh",
        "$n.checkedKwh",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawUnshiftedAllInHunOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.unshiftedMonthlyOre",
        {
          "int": "100"
        },
        "$n.safeKwh"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "unshiftedAllInHunOre",
      "op": "logic.if",
      "args": [
        "$n.hasKwh",
        "$n.rawUnshiftedAllInHunOre",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawShiftedAllInHunOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.shiftedMonthlyOre",
        {
          "int": "100"
        },
        "$n.safeKwh"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "shiftedAllInHunOre",
      "op": "logic.if",
      "args": [
        "$n.hasKwh",
        "$n.rawShiftedAllInHunOre",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "energiskattNetTenthOre",
      "ref": "$n.energiskattNetTenthOre",
      "type": "integer"
    },
    {
      "id": "energiskattGrossTenthOre",
      "ref": "$n.energiskattGrossTenthOre",
      "type": "integer"
    },
    {
      "id": "isNorrlandTax",
      "ref": "$n.isNorrlandTax",
      "type": "integer"
    },
    {
      "id": "spotFactorPct",
      "ref": "$n.spotFactorPct",
      "type": "integer"
    },
    {
      "id": "spotDiscountPct",
      "ref": "$n.spotDiscountPct",
      "type": "integer"
    },
    {
      "id": "nightPeakFactorPct",
      "ref": "$n.nightPeakFactorPct",
      "type": "integer"
    },
    {
      "id": "shiftedSpotHunOre",
      "ref": "$n.shiftedSpotHunOre",
      "type": "decimal",
      "scale": 2
    },
    {
      "id": "shiftedPeakHunKw",
      "ref": "$n.shiftedPeakHunKw",
      "type": "decimal",
      "scale": 2
    },
    {
      "id": "unshiftedSpotOre",
      "ref": "$n.unshiftedSpotOre",
      "type": "money"
    },
    {
      "id": "shiftedSpotOre",
      "ref": "$n.shiftedSpotOre",
      "type": "money"
    },
    {
      "id": "energiskattGrossOre",
      "ref": "$n.energiskattGrossOre",
      "type": "money"
    },
    {
      "id": "gridTransferOre",
      "ref": "$n.gridTransferOre",
      "type": "money"
    },
    {
      "id": "unshiftedPeakOre",
      "ref": "$n.unshiftedPeakOre",
      "type": "money"
    },
    {
      "id": "shiftedPeakOre",
      "ref": "$n.shiftedPeakOre",
      "type": "money"
    },
    {
      "id": "unshiftedMonthlyOre",
      "ref": "$n.unshiftedMonthlyOre",
      "type": "money"
    },
    {
      "id": "shiftedMonthlyOre",
      "ref": "$n.shiftedMonthlyOre",
      "type": "money"
    },
    {
      "id": "unshiftedAnnualOre",
      "ref": "$n.unshiftedAnnualOre",
      "type": "money"
    },
    {
      "id": "shiftedAnnualOre",
      "ref": "$n.shiftedAnnualOre",
      "type": "money"
    },
    {
      "id": "spotSavingsMonthlyOre",
      "ref": "$n.spotSavingsMonthlyOre",
      "type": "money"
    },
    {
      "id": "peakSavingsMonthlyOre",
      "ref": "$n.peakSavingsMonthlyOre",
      "type": "money"
    },
    {
      "id": "totalSavingsMonthlyOre",
      "ref": "$n.totalSavingsMonthlyOre",
      "type": "money"
    },
    {
      "id": "totalSavingsAnnualOre",
      "ref": "$n.totalSavingsAnnualOre",
      "type": "money"
    },
    {
      "id": "shiftedVatMonthlyOre",
      "ref": "$n.shiftedVatMonthlyOre",
      "type": "money"
    },
    {
      "id": "fixedFloorGrossHunOre",
      "ref": "$n.fixedFloorGrossHunOre",
      "type": "decimal",
      "scale": 2
    },
    {
      "id": "hasKwh",
      "ref": "$n.hasKwh",
      "type": "boolean"
    },
    {
      "id": "unshiftedAllInHunOre",
      "ref": "$n.unshiftedAllInHunOre",
      "type": "decimal",
      "scale": 2
    },
    {
      "id": "shiftedAllInHunOre",
      "ref": "$n.shiftedAllInHunOre",
      "type": "decimal",
      "scale": 2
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
        "type": "kpi",
        "refs": [
          "totalSavingsMonthlyOre",
          "spotSavingsMonthlyOre",
          "peakSavingsMonthlyOre",
          "shiftedAllInHunOre"
        ]
      },
      {
        "type": "compare"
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
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "SE-KVARTS-01-DEFAULT-SE3-VILLA-EV",
      "SE-KVARTS-02-SE1-LULEA-NORRLANDSAVDRAG",
      "SE-KVARTS-03-SE4-MALMO-HP-EV",
      "SE-KVARTS-04-SE3-APARTMENT-NO-PEAK-FEE",
      "SE-KVARTS-05-SE2-SUNDSVALL-STANDARD-TAX",
      "SE-KVARTS-06-ZERO-KWH-FIXED-AND-PEAK-ONLY",
      "SE-KVARTS-07-ZERO-KWH-ZERO-KW-IDLE-CABIN",
      "SE-KVARTS-08-ZERO-SPOT-PRICE-FLOOR-TAX-INVARIANT",
      "SE-KVARTS-09-LIGHT-SHIFT-70PCT-PEAK",
      "SE-KVARTS-10-WINTER-SPIKE-250-ORE-SE4",
      "SE-KVARTS-11-EXACT-HALF-UP-MIDPOINTS",
      "SE-KVARTS-12-CUSTOM-DSO-50KR-KW",
      "SE-KVARTS-13-LARGE-FUSE-35A-990KR",
      "SE-KVARTS-14-SE1-LOW-SPOT-18-50-ORE",
      "SE-KVARTS-15-MAX-BOUNDARY-15000KWH-50KW",
      "SE-KVARTS-16-ALL-ZERO-COSTS-SE1-TAX-FLOOR",
      "SE-KVARTS-17-ELLEVIO-JUN2026-FUSE-20A",
      "SE-KVARTS-18-SE2-NORRLANDSAVDRAG-DECOUPLED"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));

'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const seCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof SeKvartsCalc !== 'undefined' ? SeKvartsCalc : null);

if (!seCalcMod) {
  throw new Error('SeKvartsCalc (calc.js) must be loaded before app.js');
}

const {
  LAW_META,
  isLawReviewDue,
  BIDDING_ZONES,
  TAX_REGIONS,
  SHIFT_PROFILES,
  TARIFF_MODELS,
  MAX_MONTHLY_KWH,
  MAX_SPOT_HUN_ORE,
  MAX_PEAK_TENTH_KW,
  MAX_PEAK_FEE_ORE,
  MAX_FIXED_GRID_ORE,
  MAX_TRANSFER_HUN_ORE,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  fmtSekOre,
  fmtSignedSekOre,
  fmtOreFromHunOre,
  fmtKwFromHunKw,
  fmtInt,
  formatScaledForInput,
  parseStrictKwhInt,
  parseStrictDecimal,
  normalizeStateRuntime,
  detectMatchingPreset,
  detectMatchingTariffModel,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts
} = seCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  // R266: Atomically retract every derived output and rule trace code on invalid draft
  const DERIVED_OUTPUT_IDS = [
    'traceRuleVal',
    'monthlySavingsOut',
    'annualSavingsOut',
    'barDayVal',
    'barNightVal',
    'barTaxGridVal',
    'spotSaveOut',
    'spotSaveSub',
    'peakSaveOut',
    'peakSaveSub',
    'allInNightOut',
    'allInNightSub',
    'taxFloorOut',
    'taxFloorSub'
  ];

  const stateSchema = CalculatorKit.createStrictStateSchema({
    biddingZone: {
      type: 'enum',
      options: [...BIDDING_ZONES],
      default: DEFAULT_STATE.biddingZone
    },
    taxRegion: {
      type: 'enum',
      options: [...TAX_REGIONS],
      default: DEFAULT_STATE.taxRegion
    },
    shiftProfile: {
      type: 'enum',
      options: [...SHIFT_PROFILES],
      default: DEFAULT_STATE.shiftProfile
    },
    monthlyKwh: {
      type: 'int',
      min: 0,
      max: MAX_MONTHLY_KWH,
      default: DEFAULT_STATE.monthlyKwh,
      v2String: true
    },
    spotHunOre: {
      type: 'int',
      min: 0,
      max: MAX_SPOT_HUN_ORE,
      default: DEFAULT_STATE.spotHunOre,
      v2String: true
    },
    peakTenthKw: {
      type: 'int',
      min: 0,
      max: MAX_PEAK_TENTH_KW,
      default: DEFAULT_STATE.peakTenthKw,
      v2String: true
    },
    peakFeeOre: {
      type: 'int',
      min: 0,
      max: MAX_PEAK_FEE_ORE,
      default: DEFAULT_STATE.peakFeeOre,
      v2String: true
    },
    fixedGridOre: {
      type: 'int',
      min: 0,
      max: MAX_FIXED_GRID_ORE,
      default: DEFAULT_STATE.fixedGridOre,
      v2String: true
    },
    gridTransferHunOre: {
      type: 'int',
      min: 0,
      max: MAX_TRANSFER_HUN_ORE,
      default: DEFAULT_STATE.gridTransferHunOre,
      v2String: true
    }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['se1Lulea', 'presetSe1LuleaBtn'],
    ['se3Stockholm', 'presetSe3StockholmBtn'],
    ['se4Malmo', 'presetSe4MalmoBtn'],
    ['se3Apt', 'presetSe3AptBtn']
  ];

  const TARIFF_BTN_MAP = [
    ['effekt', 'tariffEffektBtn'],
    ['fuse20', 'tariffFuse20Btn']
  ];

  function profileLabel(code, t) {
    if (code === 'light') return t.profileLight;
    if (code === 'evHeatNight') return t.profileEvHeatNight;
    return t.profileEvNight;
  }

  function taxRegionLabel(code, t) {
    return code === 'north' ? t.taxRegionNorth : t.taxRegionStandard;
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'se-kvartspris',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    inputs: [
      {
        id: 'monthlyKwhInput',
        field: 'monthlyKwh',
        parse: raw => parseStrictKwhInt(raw, { min: 0, max: MAX_MONTHLY_KWH }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'kwhDown',
        stepUpId: 'kwhUp',
        stepDelta: 100,
        stepMin: 0,
        stepMax: MAX_MONTHLY_KWH
      },
      {
        id: 'spotOreInput',
        field: 'spotHunOre',
        parse: raw => parseStrictDecimal(raw, { digits: 2, min: 0, max: MAX_SPOT_HUN_ORE }),
        formatDisplay: (val, { lang }) => formatScaledForInput(val, 2, lang),
        formatFocus: (val, { lang }) => formatScaledForInput(val, 2, lang),
        stepDownId: 'spotDown',
        stepUpId: 'spotUp',
        stepDelta: 500,
        stepMin: 0,
        stepMax: MAX_SPOT_HUN_ORE
      },
      {
        id: 'peakKwInput',
        field: 'peakTenthKw',
        parse: raw => parseStrictDecimal(raw, { digits: 1, min: 0, max: MAX_PEAK_TENTH_KW }),
        formatDisplay: (val, { lang }) => formatScaledForInput(val, 1, lang),
        formatFocus: (val, { lang }) => formatScaledForInput(val, 1, lang),
        stepDownId: 'peakKwDown',
        stepUpId: 'peakKwUp',
        stepDelta: 5,
        stepMin: 0,
        stepMax: MAX_PEAK_TENTH_KW
      },
      {
        id: 'peakFeeInput',
        field: 'peakFeeOre',
        parse: raw => parseStrictDecimal(raw, { digits: 2, min: 0, max: MAX_PEAK_FEE_ORE }),
        formatDisplay: (val, { lang }) => formatScaledForInput(val, 2, lang),
        formatFocus: (val, { lang }) => formatScaledForInput(val, 2, lang),
        stepDownId: 'peakFeeDown',
        stepUpId: 'peakFeeUp',
        stepDelta: 500,
        stepMin: 0,
        stepMax: MAX_PEAK_FEE_ORE
      },
      {
        id: 'fixedGridInput',
        field: 'fixedGridOre',
        parse: raw => parseStrictDecimal(raw, { digits: 2, min: 0, max: MAX_FIXED_GRID_ORE }),
        formatDisplay: (val, { lang }) => formatScaledForInput(val, 2, lang),
        formatFocus: (val, { lang }) => formatScaledForInput(val, 2, lang),
        stepDownId: 'fixedGridDown',
        stepUpId: 'fixedGridUp',
        stepDelta: 2500,
        stepMin: 0,
        stepMax: MAX_FIXED_GRID_ORE
      },
      {
        id: 'gridTransferInput',
        field: 'gridTransferHunOre',
        parse: raw => parseStrictDecimal(raw, { digits: 2, min: 0, max: MAX_TRANSFER_HUN_ORE }),
        formatDisplay: (val, { lang }) => formatScaledForInput(val, 2, lang),
        formatFocus: (val, { lang }) => formatScaledForInput(val, 2, lang),
        stepDownId: 'gridTransferDown',
        stepUpId: 'gridTransferUp',
        stepDelta: 100,
        stepMin: 0,
        stepMax: MAX_TRANSFER_HUN_ORE
      }
    ],
    segmented: [
      {
        selector: '[data-bidding-zone]',
        datasetKey: 'biddingZone',
        field: 'biddingZone'
      },
      {
        selector: '[data-tax-region]',
        datasetKey: 'taxRegion',
        field: 'taxRegion'
      },
      {
        selector: '[data-shift-profile]',
        datasetKey: 'shiftProfile',
        field: 'shiftProfile'
      }
    ],
    renderView({ state, drafts, hasDraftError, lang, t }) {
      const activeDraftKeys = Object.keys(drafts);
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }
      const matchedTariff = activeDraftKeys.length > 0 ? null : detectMatchingTariffModel(state);
      for (const [key, btnId] of TARIFF_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedTariff === key));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts);
      const lawBannerEl = el('lawReview');
      if (lawBannerEl) {
        lawBannerEl.hidden = !(
          isLawReviewDue() ||
          Boolean(res?.dateCtx?.staleRuleFallback) ||
          Boolean(res?.dateCtx?.reviewDue)
        );
      }

      const pill = el('statusPill');
      const banner = el('insightBanner');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        const errMsg = res.status === 'notApplicable'
          ? t.dateNotApplicableHint
          : (res.errorKind === 'int'
              ? t.invalidIntFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr)
              : (res.errorKind === 'kw1'
                  ? t.invalidKwFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr)
                  : (res.errorKind === 'ore2'
                      ? t.invalidOreFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr)
                      : t.invalidKrFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr))));

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        for (const id of DERIVED_OUTPUT_IDS) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        el('barDayFill').style.width = '0%';
        el('barNightFill').style.width = '0%';
        el('barTaxGridFill').style.width = '0%';
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const perMo = t.perMonthSuffix;
      const perYr = t.perYearSuffix;
      const hasSavings = res.totalSavingsMonthlyOre > 0;

      el('monthlySavingsOut').textContent = `${fmtSignedSekOre(res.totalSavingsMonthlyOre, lang)}${perMo}`;
      el('annualSavingsOut').textContent = `${fmtSignedSekOre(res.totalSavingsAnnualOre, lang)}${perYr}`;

      pill.dataset.status = 'ok';
      pill.textContent = hasSavings
        ? t.statusSavingsFmt.replaceAll('{savings}', fmtSekOre(res.totalSavingsMonthlyOre, lang))
        : t.statusZeroSavings;

      // 3-way visual comparison bars
      const taxPlusFixedOre = res.energiskattGrossOre + res.gridTransferOre + state.fixedGridOre;
      const maxBar = Math.max(res.unshiftedMonthlyOre, res.shiftedMonthlyOre, taxPlusFixedOre, 100);
      const barPct = v => (v > 0 ? Math.min(100, Math.max(4, (v / maxBar) * 100)) : 0);

      el('barDayFill').style.width = `${barPct(res.unshiftedMonthlyOre).toFixed(1)}%`;
      el('barNightFill').style.width = `${barPct(res.shiftedMonthlyOre).toFixed(1)}%`;
      el('barTaxGridFill').style.width = `${barPct(taxPlusFixedOre).toFixed(1)}%`;

      el('barDayVal').textContent = fmtSekOre(res.unshiftedMonthlyOre, lang);
      el('barNightVal').textContent = fmtSekOre(res.shiftedMonthlyOre, lang);
      el('barTaxGridVal').textContent = fmtSekOre(taxPlusFixedOre, lang);

      // 4 KPI cells
      el('spotSaveOut').textContent = `${fmtSekOre(res.spotSavingsMonthlyOre, lang)}${perMo}`;
      el('spotSaveSub').textContent = t.kpiSpotSaveSubFmt
        .replaceAll('{pct}', String(res.spotDiscountPct))
        .replaceAll('{spot}', formatScaledForInput(res.shiftedSpotHunOre, 2, lang) + '\u00A0öre');

      el('peakSaveOut').textContent = `${fmtSekOre(res.peakSavingsMonthlyOre, lang)}${perMo}`;
      el('peakSaveSub').textContent = t.kpiPeakSaveSubFmt
        .replaceAll('{peak}', fmtKwFromHunKw(res.shiftedPeakHunKw, lang))
        .replaceAll('{pct}', String(res.nightPeakFactorPct));

      if (!res.hasKwh) {
        el('allInNightOut').textContent = t.kpiAllInZeroKwh;
        el('allInNightSub').textContent = t.kpiAllInSubFmt
          .replaceAll('{day}', t.kpiAllInZeroKwh)
          .replaceAll('{vat}', fmtSekOre(res.shiftedVatMonthlyOre, lang));
      } else {
        el('allInNightOut').textContent = fmtOreFromHunOre(res.shiftedAllInHunOre, lang);
        el('allInNightSub').textContent = t.kpiAllInSubFmt
          .replaceAll('{day}', fmtOreFromHunOre(res.unshiftedAllInHunOre, lang))
          .replaceAll('{vat}', fmtSekOre(res.shiftedVatMonthlyOre, lang));
      }

      el('taxFloorOut').textContent = fmtOreFromHunOre(res.fixedFloorGrossHunOre, lang);
      el('taxFloorSub').textContent = (res.isNorrlandTax ? t.kpiTaxFloorSubNorrFmt : t.kpiTaxFloorSubStdFmt)
        .replaceAll('{tr}', formatScaledForInput(state.gridTransferHunOre, 2, lang));

      // Outcome-aware insight copy
      const zeroKwhWithPositivePeak = !res.hasKwh && state.peakTenthKw > 0;
      if (zeroKwhWithPositivePeak) {
        banner.dataset.tone = 'warn';
        if (hasSavings) {
          banner.textContent = t.insightZeroKwhPeakWarnFmt
            .replaceAll('{peakSave}', fmtSekOre(res.peakSavingsMonthlyOre, lang))
            .replaceAll('{annual}', fmtSekOre(res.totalSavingsAnnualOre, lang))
            .replaceAll('{nightTotal}', fmtSekOre(res.shiftedMonthlyOre, lang));
        } else {
          banner.textContent = t.insightZeroKwhPeakZeroSaveFmt
            .replaceAll('{nightTotal}', fmtSekOre(res.shiftedMonthlyOre, lang));
        }
      } else if (!hasSavings) {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightZeroSavingsFmt
          .replaceAll('{nightTotal}', fmtSekOre(res.shiftedMonthlyOre, lang));
      } else {
        banner.dataset.tone = 'ok';
        const peakFormatted = fmtKwFromHunKw(res.shiftedPeakHunKw, lang);
        const peakDesc = res.peakSavingsMonthlyOre === 0
          ? t.insightPeakDescZero
          : (res.nightPeakFactorPct === 50
              ? t.insightPeakDesc50.replaceAll('{peak}', peakFormatted)
              : t.insightPeakDesc70.replaceAll('{peak}', peakFormatted));
        banner.textContent = t.insightActiveFmt
          .replaceAll('{zone}', state.biddingZone)
          .replaceAll('{monthly}', fmtSekOre(res.totalSavingsMonthlyOre, lang))
          .replaceAll('{annual}', fmtSekOre(res.totalSavingsAnnualOre, lang))
          .replaceAll('{spotSave}', fmtSekOre(res.spotSavingsMonthlyOre, lang))
          .replaceAll('{peakSave}', fmtSekOre(res.peakSavingsMonthlyOre, lang))
          .replaceAll('{peakDesc}', peakDesc)
          .replaceAll('{nightTotal}', fmtSekOre(res.shiftedMonthlyOre, lang));
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, lang, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy: omit personal usage & tariff rates unless explicitly opted in
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const allInDisplay = res.hasKwh ? fmtOreFromHunOre(res.shiftedAllInHunOre, lang) : t.kpiAllInZeroKwh;
      const summary = t.summaryTemplate
        .replaceAll('{zone}', state.biddingZone)
        .replaceAll('{kwh}', fmtInt(state.monthlyKwh, lang))
        .replaceAll('{profile}', profileLabel(state.shiftProfile, t))
        .replaceAll('{dayTotal}', fmtSekOre(res.unshiftedMonthlyOre, lang))
        .replaceAll('{nightTotal}', fmtSekOre(res.shiftedMonthlyOre, lang))
        .replaceAll('{moSave}', fmtSekOre(res.totalSavingsMonthlyOre, lang))
        .replaceAll('{yrSave}', fmtSekOre(res.totalSavingsAnnualOre, lang))
        .replaceAll('{spotSave}', fmtSekOre(res.spotSavingsMonthlyOre, lang))
        .replaceAll('{peakSave}', fmtSekOre(res.peakSavingsMonthlyOre, lang))
        .replaceAll('{allIn}', allInDisplay);

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      const rows = [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.csvRowZone }, { kind: 'text', value: state.biddingZone }, { kind: 'text', value: t.csvUnitZone }],
        [{ kind: 'text', value: t.csvRowTaxRegion }, { kind: 'text', value: taxRegionLabel(state.taxRegion, t) }, { kind: 'text', value: t.csvUnitTaxRegion }],
        [{ kind: 'text', value: t.csvRowProfile }, { kind: 'text', value: profileLabel(state.shiftProfile, t) }, { kind: 'text', value: t.csvUnitProfile }],
        [{ kind: 'text', value: t.csvRowKwh }, { kind: 'validated-number', minor: BigInt(state.monthlyKwh), digits: 0 }, { kind: 'text', value: t.csvUnitKwhMo }],
        [{ kind: 'text', value: t.csvRowSpotNet }, { kind: 'validated-number', minor: BigInt(state.spotHunOre), digits: 2 }, { kind: 'text', value: t.csvUnitOreNet }],
        [{ kind: 'text', value: t.csvRowShiftedSpotNet }, { kind: 'validated-number', minor: BigInt(res.shiftedSpotHunOre), digits: 2 }, { kind: 'text', value: t.csvUnitOreNet }],
        [{ kind: 'text', value: t.csvRowTaxNet }, { kind: 'validated-number', minor: BigInt(res.energiskattNetTenthOre), digits: 1 }, { kind: 'text', value: t.csvUnitOreNet }],
        [{ kind: 'text', value: t.csvRowTaxGross }, { kind: 'validated-number', minor: BigInt(res.energiskattGrossTenthOre), digits: 1 }, { kind: 'text', value: t.csvUnitOreGross }],
        [{ kind: 'text', value: t.csvRowPeakKw }, { kind: 'validated-number', minor: BigInt(state.peakTenthKw), digits: 1 }, { kind: 'text', value: t.csvUnitKw }],
        [{ kind: 'text', value: t.csvRowShiftedPeakKw }, { kind: 'validated-number', minor: BigInt(res.shiftedPeakHunKw), digits: 2 }, { kind: 'text', value: t.csvUnitKw }],
        [{ kind: 'text', value: t.csvRowPeakFee }, { kind: 'validated-number', minor: BigInt(state.peakFeeOre), digits: 2 }, { kind: 'text', value: t.csvUnitKrKw }],
        [{ kind: 'text', value: t.csvRowDaySpot }, { kind: 'validated-number', minor: BigInt(res.unshiftedSpotOre), digits: 2 }, { kind: 'text', value: t.csvUnitSekMo }],
        [{ kind: 'text', value: t.csvRowNightSpot }, { kind: 'validated-number', minor: BigInt(res.shiftedSpotOre), digits: 2 }, { kind: 'text', value: t.csvUnitSekMo }],
        [{ kind: 'text', value: t.csvRowEnergiskatt }, { kind: 'validated-number', minor: BigInt(res.energiskattGrossOre), digits: 2 }, { kind: 'text', value: t.csvUnitSekMo }],
        [{ kind: 'text', value: t.csvRowTransfer }, { kind: 'validated-number', minor: BigInt(res.gridTransferOre), digits: 2 }, { kind: 'text', value: t.csvUnitSekMo }],
        [{ kind: 'text', value: t.csvRowFixedGrid }, { kind: 'validated-number', minor: BigInt(state.fixedGridOre), digits: 2 }, { kind: 'text', value: t.csvUnitSekMo }],
        [{ kind: 'text', value: t.csvRowDayPeak }, { kind: 'validated-number', minor: BigInt(res.unshiftedPeakOre), digits: 2 }, { kind: 'text', value: t.csvUnitSekMo }],
        [{ kind: 'text', value: t.csvRowNightPeak }, { kind: 'validated-number', minor: BigInt(res.shiftedPeakOre), digits: 2 }, { kind: 'text', value: t.csvUnitSekMo }],
        [{ kind: 'text', value: t.csvRowDayTotal }, { kind: 'validated-number', minor: BigInt(res.unshiftedMonthlyOre), digits: 2 }, { kind: 'text', value: t.csvUnitSekMo }],
        [{ kind: 'text', value: t.csvRowNightTotal }, { kind: 'validated-number', minor: BigInt(res.shiftedMonthlyOre), digits: 2 }, { kind: 'text', value: t.csvUnitSekMo }],
        [{ kind: 'text', value: t.csvRowSpotSavings }, { kind: 'validated-number', minor: BigInt(res.spotSavingsMonthlyOre), digits: 2 }, { kind: 'text', value: t.csvUnitSekMo }],
        [{ kind: 'text', value: t.csvRowPeakSavings }, { kind: 'validated-number', minor: BigInt(res.peakSavingsMonthlyOre), digits: 2 }, { kind: 'text', value: t.csvUnitSekMo }],
        [{ kind: 'text', value: t.csvRowTotalSavingsMo }, { kind: 'validated-number', minor: BigInt(res.totalSavingsMonthlyOre), digits: 2 }, { kind: 'text', value: t.csvUnitSekMo }],
        [{ kind: 'text', value: t.csvRowTotalSavingsYr }, { kind: 'validated-number', minor: BigInt(res.totalSavingsAnnualOre), digits: 2 }, { kind: 'text', value: t.csvUnitSekYr }],
        [{ kind: 'text', value: t.csvRowVatMonthly }, { kind: 'validated-number', minor: BigInt(res.shiftedVatMonthlyOre), digits: 2 }, { kind: 'text', value: t.csvUnitSekMo }]
      ];
      if (res.hasKwh) {
        rows.push([
          { kind: 'text', value: t.csvRowAllInNight },
          { kind: 'validated-number', minor: BigInt(res.shiftedAllInHunOre), digits: 2 },
          { kind: 'text', value: t.csvUnitOreGross }
        ]);
      } else {
        rows.push([
          { kind: 'text', value: t.csvRowAllInNight },
          { kind: 'text', value: t.kpiAllInZeroKwh },
          { kind: 'text', value: t.csvUnitOreGross }
        ]);
      }
      return rows;
    }
  });

  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    btn.onclick = () => {
      const preset = PRESET_SCENARIOS[key];
      if (!preset) return;
      workbench.applyExternalState(
        { ...preset },
        { persist: true, pushToHistory: true, historyLabel: `preset-${key}` }
      );
    };
  }

  for (const [key, btnId] of TARIFF_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    btn.onclick = () => {
      const model = TARIFF_MODELS[key];
      if (!model) return;
      workbench.applyExternalState(
        { ...workbench.getState(), ...model },
        { persist: true, pushToHistory: true, historyLabel: `tariff-${key}` }
      );
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = seCalcMod;
}
})();

'use strict';

// Single-source-of-truth adapter delegating all Sweden 2026 Electricity Bill
// (15-min Kvartspris Nord Pool SE1-SE4 + Ellevio 2026 Effekttariff top-3 peak with 50% night weight 22-06
// + Skatteverket 2026 Energiskatt 36.0 / 26.4 öre/kWh excl. moms + 25% moms)
// calculations to calculator-kit + descriptor.
const SeKvartsCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const SE_PARAMS = DESCRIPTOR.params.se2026;
const ACTIVE_RULESET = DESCRIPTOR.ruleSets[0];

const LAW_META = Object.freeze({
  region: 'SE',
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  const day = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  return day >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const BIDDING_ZONES = Object.freeze(['SE1', 'SE2', 'SE3', 'SE4']);
const TAX_REGIONS = Object.freeze(['standard', 'north']);
const SHIFT_PROFILES = Object.freeze(['light', 'evNight', 'evHeatNight']);
const TARIFF_MODELS = Object.freeze({
  effekt: Object.freeze({ peakFeeOre: 8125, fixedGridOre: 39500, gridTransferHunOre: 700 }),
  fuse20: Object.freeze({ peakFeeOre: 0, fixedGridOre: 59000, gridTransferHunOre: 2600 })
});
const MAX_MONTHLY_KWH = Number(SE_PARAMS.maxMonthlyKwh);
const MAX_SPOT_HUN_ORE = Number(SE_PARAMS.maxSpotHunOre);
const MAX_PEAK_TENTH_KW = Number(SE_PARAMS.maxPeakTenthKw);
const MAX_PEAK_FEE_ORE = Number(SE_PARAMS.maxPeakFeeOre);
const MAX_FIXED_GRID_ORE = Number(SE_PARAMS.maxFixedGridOre);
const MAX_TRANSFER_HUN_ORE = Number(SE_PARAMS.maxTransferHunOre);

const DEFAULT_STATE = Object.freeze({
  biddingZone: 'SE3',
  taxRegion: 'standard',
  shiftProfile: 'evNight',
  monthlyKwh: 1200,
  spotHunOre: 9200,
  peakTenthKw: 70,
  peakFeeOre: 8125,
  fixedGridOre: 39500,
  gridTransferHunOre: 700
});

const PRESET_SCENARIOS = Object.freeze({
  se1Lulea: Object.freeze({
    biddingZone: 'SE1',
    taxRegion: 'north',
    shiftProfile: 'evNight',
    monthlyKwh: 1500,
    spotHunOre: 4800,
    peakTenthKw: 80,
    peakFeeOre: 8125,
    fixedGridOre: 39500,
    gridTransferHunOre: 700
  }),
  se3Stockholm: Object.freeze({
    biddingZone: 'SE3',
    taxRegion: 'standard',
    shiftProfile: 'evNight',
    monthlyKwh: 1200,
    spotHunOre: 9200,
    peakTenthKw: 70,
    peakFeeOre: 8125,
    fixedGridOre: 39500,
    gridTransferHunOre: 700
  }),
  se4Malmo: Object.freeze({
    biddingZone: 'SE4',
    taxRegion: 'standard',
    shiftProfile: 'evHeatNight',
    monthlyKwh: 1600,
    spotHunOre: 12400,
    peakTenthKw: 95,
    peakFeeOre: 8125,
    fixedGridOre: 39500,
    gridTransferHunOre: 700
  }),
  se3Apt: Object.freeze({
    biddingZone: 'SE3',
    taxRegion: 'standard',
    shiftProfile: 'light',
    monthlyKwh: 300,
    spotHunOre: 9200,
    peakTenthKw: 0,
    peakFeeOre: 0,
    fixedGridOre: 12000,
    gridTransferHunOre: 2600
  })
});

function fmtSek(n, lang = 'sv') {
  const num = Number(n) || 0;
  const roundedMag = Math.round(Math.abs(num) * 100);
  const neg = num < 0 && roundedMag > 0 ? '−' : '';
  const absSek = roundedMag / 100;
  const formatted = new Intl.NumberFormat(lang === 'sv' ? 'sv-SE' : 'en-GB', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(absSek);
  return lang === 'sv' ? `${neg}${formatted}\u00A0kr` : `${neg}${formatted}\u00A0SEK`;
}

function fmtSignedSek(n, lang = 'sv') {
  const num = Number(n) || 0;
  const roundedMag = Math.round(Math.abs(num) * 100);
  const sign = roundedMag === 0 ? '' : (num > 0 ? '+' : '−');
  const absSek = roundedMag / 100;
  const formatted = new Intl.NumberFormat(lang === 'sv' ? 'sv-SE' : 'en-GB', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(absSek);
  return lang === 'sv' ? `${sign}${formatted}\u00A0kr` : `${sign}${formatted}\u00A0SEK`;
}

function fmtSekOre(ore, lang = 'sv') {
  return fmtSek(Number(ore) / 100, lang);
}

function fmtSignedSekOre(ore, lang = 'sv') {
  return fmtSignedSek(Number(ore) / 100, lang);
}

function fmtOreFromHunOre(hunOre, lang = 'sv') {
  const n = Math.round(Number(hunOre) || 0);
  const neg = n < 0 ? '−' : '';
  const abs = Math.abs(n);
  const sep = lang === 'sv' ? ',' : '.';
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  return `${neg}${whole}${sep}${frac}\u00A0öre/kWh`;
}

function fmtKwFromHunKw(hunKw, lang = 'sv') {
  const n = Math.round(Number(hunKw) || 0);
  const sep = lang === 'sv' ? ',' : '.';
  const whole = Math.floor(Math.abs(n) / 100);
  const frac = String(Math.abs(n) % 100).padStart(2, '0');
  return `${whole}${sep}${frac}\u00A0kW`;
}

function fmtInt(n, lang = 'sv') {
  return new Intl.NumberFormat(lang === 'sv' ? 'sv-SE' : 'en-GB', {
    maximumFractionDigits: 0
  }).format(Math.round(Number(n) || 0));
}

function formatScaledForInput(minor, scale, lang = 'sv') {
  const sep = lang === 'sv' ? ',' : '.';
  return CK.formatMinorToDecimalString(BigInt(Math.round(Number(minor) || 0)), scale, sep);
}

function parseStrictKwhInt(raw, { min = 0, max = MAX_MONTHLY_KWH } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function parseStrictDecimal(raw, { digits = 2, min = 0, max = MAX_FIXED_GRID_ORE } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (trimmed.includes(',') && trimmed.includes('.')) {
    return { ok: false, status: 'invalid', reason: 'mixed-separators', value: null };
  }
  const decimal = trimmed.includes('.') ? '.' : ',';
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits,
    decimal,
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function clampInt(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function normalizeStateRuntime(raw) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const biddingZone = BIDDING_ZONES.includes(obj.biddingZone) ? obj.biddingZone : DEFAULT_STATE.biddingZone;
  const taxRegion = TAX_REGIONS.includes(obj.taxRegion) ? obj.taxRegion : DEFAULT_STATE.taxRegion;
  return {
    biddingZone,
    taxRegion,
    shiftProfile: SHIFT_PROFILES.includes(obj.shiftProfile) ? obj.shiftProfile : DEFAULT_STATE.shiftProfile,
    monthlyKwh: clampInt(obj.monthlyKwh, 0, MAX_MONTHLY_KWH, DEFAULT_STATE.monthlyKwh),
    spotHunOre: clampInt(obj.spotHunOre, 0, MAX_SPOT_HUN_ORE, DEFAULT_STATE.spotHunOre),
    peakTenthKw: clampInt(obj.peakTenthKw, 0, MAX_PEAK_TENTH_KW, DEFAULT_STATE.peakTenthKw),
    peakFeeOre: clampInt(obj.peakFeeOre, 0, MAX_PEAK_FEE_ORE, DEFAULT_STATE.peakFeeOre),
    fixedGridOre: clampInt(obj.fixedGridOre, 0, MAX_FIXED_GRID_ORE, DEFAULT_STATE.fixedGridOre),
    gridTransferHunOre: clampInt(obj.gridTransferHunOre, 0, MAX_TRANSFER_HUN_ORE, DEFAULT_STATE.gridTransferHunOre)
  };
}

function detectMatchingPreset(st) {
  if (!st || typeof st !== 'object') return null;
  for (const [key, p] of Object.entries(PRESET_SCENARIOS)) {
    if (
      st.biddingZone === p.biddingZone &&
      st.taxRegion === p.taxRegion &&
      st.shiftProfile === p.shiftProfile &&
      st.monthlyKwh === p.monthlyKwh &&
      st.spotHunOre === p.spotHunOre &&
      st.peakTenthKw === p.peakTenthKw &&
      st.peakFeeOre === p.peakFeeOre &&
      st.fixedGridOre === p.fixedGridOre &&
      st.gridTransferHunOre === p.gridTransferHunOre
    ) {
      return key;
    }
  }
  return null;
}

function detectMatchingTariffModel(st) {
  if (!st || typeof st !== 'object') return null;
  for (const [key, m] of Object.entries(TARIFF_MODELS)) {
    if (
      st.peakFeeOre === m.peakFeeOre &&
      st.fixedGridOre === m.fixedGridOre &&
      st.gridTransferHunOre === m.gridTransferHunOre
    ) {
      return key;
    }
  }
  return null;
}

function encodeScenarioHash(cleanState) {
  const s = normalizeStateRuntime(cleanState);
  const p = new URLSearchParams({
    z: s.biddingZone,
    tx: s.taxRegion,
    sp: s.shiftProfile,
    kwh: String(s.monthlyKwh),
    so: String(s.spotHunOre),
    kw: String(s.peakTenthKw),
    pf: String(s.peakFeeOre),
    fg: String(s.fixedGridOre),
    tr: String(s.gridTransferHunOre)
  });
  return '#' + p.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  try {
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    const p = new URLSearchParams(raw);
    if (!p.has('kwh') && !p.has('so') && !p.has('kw')) return null;

    const z = p.get('z') ?? DEFAULT_STATE.biddingZone;
    const tx = p.has('tx') ? p.get('tx') : (z === 'SE1' ? 'north' : DEFAULT_STATE.taxRegion);
    const sp = p.get('sp') ?? DEFAULT_STATE.shiftProfile;
    if (!BIDDING_ZONES.includes(z) || !TAX_REGIONS.includes(tx) || !SHIFT_PROFILES.includes(sp)) return null;

    const parseBoundedInt = (key, min, max, fallback) => {
      if (!p.has(key)) return fallback;
      const v = p.get(key);
      if (!/^\d+$/.test(v)) return null;
      const n = Number(v);
      if (!Number.isSafeInteger(n) || n < min || n > max) return null;
      return n;
    };

    const kwh = parseBoundedInt('kwh', 0, MAX_MONTHLY_KWH, DEFAULT_STATE.monthlyKwh);
    const so = parseBoundedInt('so', 0, MAX_SPOT_HUN_ORE, DEFAULT_STATE.spotHunOre);
    const kw = parseBoundedInt('kw', 0, MAX_PEAK_TENTH_KW, DEFAULT_STATE.peakTenthKw);
    const pf = parseBoundedInt('pf', 0, MAX_PEAK_FEE_ORE, DEFAULT_STATE.peakFeeOre);
    const fg = parseBoundedInt('fg', 0, MAX_FIXED_GRID_ORE, DEFAULT_STATE.fixedGridOre);
    const tr = parseBoundedInt('tr', 0, MAX_TRANSFER_HUN_ORE, DEFAULT_STATE.gridTransferHunOre);

    if ([kwh, so, kw, pf, fg, tr].some(x => x === null)) return null;

    return normalizeStateRuntime({
      biddingZone: z,
      taxRegion: tx,
      shiftProfile: sp,
      monthlyKwh: kwh,
      spotHunOre: so,
      peakTenthKw: kw,
      peakFeeOre: pf,
      fixedGridOre: fg,
      gridTransferHunOre: tr
    });
  } catch {
    return null;
  }
}

const RUNTIME_FIELD_SPECS = Object.freeze([
  { stateKey: 'monthlyKwh', descKey: 'monthlyKwh', domId: 'monthlyKwhInput', kind: 'int', digits: 0, min: 0, max: MAX_MONTHLY_KWH },
  { stateKey: 'spotHunOre', descKey: 'spotOreNet', domId: 'spotOreInput', kind: 'ore2', digits: 2, min: 0, max: MAX_SPOT_HUN_ORE },
  { stateKey: 'peakTenthKw', descKey: 'peakKw', domId: 'peakKwInput', kind: 'kw1', digits: 1, min: 0, max: MAX_PEAK_TENTH_KW },
  { stateKey: 'peakFeeOre', descKey: 'peakFeeKrKwGross', domId: 'peakFeeInput', kind: 'kr2', digits: 2, min: 0, max: MAX_PEAK_FEE_ORE },
  { stateKey: 'fixedGridOre', descKey: 'fixedGridKrMoGross', domId: 'fixedGridInput', kind: 'kr2', digits: 2, min: 0, max: MAX_FIXED_GRID_ORE },
  { stateKey: 'gridTransferHunOre', descKey: 'gridTransferOreGross', domId: 'gridTransferInput', kind: 'ore2', digits: 2, min: 0, max: MAX_TRANSFER_HUN_ORE }
]);

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    energiskattNetTenthOre: intOut('energiskattNetTenthOre'),
    energiskattGrossTenthOre: intOut('energiskattGrossTenthOre'),
    isNorrlandTax: intOut('isNorrlandTax'),
    spotFactorPct: intOut('spotFactorPct'),
    spotDiscountPct: intOut('spotDiscountPct'),
    nightPeakFactorPct: intOut('nightPeakFactorPct'),
    shiftedSpotHunOre: intOut('shiftedSpotHunOre'),
    shiftedPeakHunKw: intOut('shiftedPeakHunKw'),
    unshiftedSpotOre: intOut('unshiftedSpotOre'),
    shiftedSpotOre: intOut('shiftedSpotOre'),
    energiskattGrossOre: intOut('energiskattGrossOre'),
    gridTransferOre: intOut('gridTransferOre'),
    unshiftedPeakOre: intOut('unshiftedPeakOre'),
    shiftedPeakOre: intOut('shiftedPeakOre'),
    unshiftedMonthlyOre: intOut('unshiftedMonthlyOre'),
    shiftedMonthlyOre: intOut('shiftedMonthlyOre'),
    unshiftedAnnualOre: intOut('unshiftedAnnualOre'),
    shiftedAnnualOre: intOut('shiftedAnnualOre'),
    spotSavingsMonthlyOre: intOut('spotSavingsMonthlyOre'),
    peakSavingsMonthlyOre: intOut('peakSavingsMonthlyOre'),
    totalSavingsMonthlyOre: intOut('totalSavingsMonthlyOre'),
    totalSavingsAnnualOre: intOut('totalSavingsAnnualOre'),
    shiftedVatMonthlyOre: intOut('shiftedVatMonthlyOre'),
    fixedFloorGrossHunOre: intOut('fixedFloorGrossHunOre'),
    hasKwh: Boolean(out.hasKwh),
    unshiftedAllInHunOre: intOut('unshiftedAllInHunOre'),
    shiftedAllInHunOre: intOut('shiftedAllInHunOre')
  };
}

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, options.evaluationDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  const biddingZone = BIDDING_ZONES.includes(state.biddingZone) ? state.biddingZone : DEFAULT_STATE.biddingZone;
  const taxRegion = TAX_REGIONS.includes(state.taxRegion) ? state.taxRegion : DEFAULT_STATE.taxRegion;
  const shiftProfile = SHIFT_PROFILES.includes(state.shiftProfile) ? state.shiftProfile : DEFAULT_STATE.shiftProfile;
  const cleanRuntime = { ...normalizeStateRuntime(state), biddingZone, taxRegion, shiftProfile };

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    if (Object.hasOwn(drafts, fSpec.stateKey)) {
      const rawDraft = drafts[fSpec.stateKey] === '__BAD_INPUT__' ? '' : String(drafts[fSpec.stateKey]);
      const parsed = fSpec.kind === 'int'
        ? parseStrictKwhInt(rawDraft, { min: fSpec.min, max: fSpec.max })
        : parseStrictDecimal(rawDraft, { digits: fSpec.digits, min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: fSpec.domId,
          errorKind: fSpec.kind,
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[fSpec.stateKey] = parsed.value;
    }
  }

  const engineInputs = {
    biddingZone: cleanRuntime.biddingZone,
    taxRegion: cleanRuntime.taxRegion,
    shiftProfile: cleanRuntime.shiftProfile,
    monthlyKwh: String(cleanRuntime.monthlyKwh),
    spotOreNet: CK.formatMinorToDecimalString(BigInt(cleanRuntime.spotHunOre), 2, ','),
    peakKw: CK.formatMinorToDecimalString(BigInt(cleanRuntime.peakTenthKw), 1, ','),
    peakFeeKrKwGross: CK.formatMinorToDecimalString(BigInt(cleanRuntime.peakFeeOre), 2, ','),
    fixedGridKrMoGross: CK.formatMinorToDecimalString(BigInt(cleanRuntime.fixedGridOre), 2, ','),
    gridTransferOreGross: CK.formatMinorToDecimalString(BigInt(cleanRuntime.gridTransferHunOre), 2, ',')
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }
  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

function computeSwedenBill(input = {}, options = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const biddingZone = src.biddingZone !== undefined ? src.biddingZone : DEFAULT_STATE.biddingZone;
  const taxRegion = src.taxRegion !== undefined ? src.taxRegion : DEFAULT_STATE.taxRegion;
  const shiftProfile = src.shiftProfile !== undefined ? src.shiftProfile : DEFAULT_STATE.shiftProfile;
  if (!BIDDING_ZONES.includes(biddingZone)) {
    return { ok: false, status: 'invalid', errorField: 'biddingZone', actionsAllowed: false, snapshot: null };
  }
  if (!TAX_REGIONS.includes(taxRegion)) {
    return { ok: false, status: 'invalid', errorField: 'taxRegion', actionsAllowed: false, snapshot: null };
  }
  if (!SHIFT_PROFILES.includes(shiftProfile)) {
    return { ok: false, status: 'invalid', errorField: 'shiftProfile', actionsAllowed: false, snapshot: null };
  }

  const runtimePatch = { ...DEFAULT_STATE, biddingZone, taxRegion, shiftProfile };
  for (const fSpec of RUNTIME_FIELD_SPECS) {
    const hasDesc = Object.hasOwn(src, fSpec.descKey) && fSpec.descKey !== fSpec.stateKey;
    const rawVal = hasDesc ? src[fSpec.descKey] : src[fSpec.stateKey];
    if (rawVal === undefined) continue;

    if (typeof rawVal === 'string') {
      const parsed = fSpec.kind === 'int'
        ? parseStrictKwhInt(rawVal, { min: fSpec.min, max: fSpec.max })
        : parseStrictDecimal(rawVal, { digits: fSpec.digits, min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return { ok: false, status: parsed.status, errorField: fSpec.descKey, reason: parsed.reason, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = parsed.value;
    } else if (typeof rawVal === 'number') {
      if (!Number.isFinite(rawVal)) {
        return { ok: false, status: 'invalid', errorField: hasDesc ? fSpec.descKey : fSpec.stateKey, actionsAllowed: false, snapshot: null };
      }
      if (hasDesc) {
        // Major-unit numeric descriptor key (e.g. peakKw: 7 -> 7.0 kW, peakFeeKrKwGross: 81.25 -> 8125 öre)
        const parsed = parseStrictDecimal(String(rawVal), { digits: fSpec.digits, min: fSpec.min, max: fSpec.max });
        if (!parsed.ok) {
          return { ok: false, status: parsed.status, errorField: fSpec.descKey, reason: parsed.reason, actionsAllowed: false, snapshot: null };
        }
        runtimePatch[fSpec.stateKey] = parsed.value;
      } else {
        // Direct minor-unit runtime stateKey (or integer monthlyKwh)
        if (!Number.isSafeInteger(rawVal) || rawVal < fSpec.min || rawVal > fSpec.max) {
          return { ok: false, status: 'outOfRange', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
        }
        runtimePatch[fSpec.stateKey] = rawVal;
      }
    } else {
      return { ok: false, status: 'invalid', errorField: hasDesc ? fSpec.descKey : fSpec.stateKey, actionsAllowed: false, snapshot: null };
    }
  }

  const hasExplicitDateOrClock = src.evaluationDate !== undefined || options.evaluationDate !== undefined || options.now !== undefined;
  return evaluateRuntimeWithDrafts(runtimePatch, {}, {
    evaluationDate: src.evaluationDate ?? options.evaluationDate ?? (hasExplicitDateOrClock ? undefined : ACTIVE_RULESET.from),
    now: options.now
  });
}

return Object.freeze({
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
  fmtSek,
  fmtSignedSek,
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
  evaluateRuntimeWithDrafts,
  computeSwedenBill
});
})();

if (typeof module !== 'undefined') {
  module.exports = SeKvartsCalc;
}

# LAW-SPEC — `se-kvartspris` (`Sweden` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `se-kvartspris`
- **Primary Model / Region**: `M02` · `SE` (`timeZone`: `Europe/Stockholm`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2027-01-01`)
- **R0 Status**: `R0-VERIFIED`（Checked At: `2026-12-31`）
- **Rule pin**: SE.ELLEVIO.2026.v1 / entitlement (§3.1), payment (§3.2), exclusions (§3.3). Require matching LAW_META, service, dates and primary evidence before use. Offline parameter snapshot SHA-256 (UTF-8, no newline) `bbd45f0a64565e6c1a5a2f8f78ae7f7e00a0c4fffe9354c4fe0c33c8a6c31058` over `SE.ELLEVIO.2026.v1|2026|tax=36-9.6|VAT=25%|JanMay:395,990,1515,2175;7;81.25|JunDec:450,590,740,1130,1730,2480;26;0|apt=120;26;0|3days:22-06x0.5`.
- **Review**: Independently checked against published charges and five scenarios. Swedish household energy tax plus Ellevio reference grid subscriptions. Recheck operator territory, fuse, tariff date, supplier, tax municipality and actual interval data before billing. New calendar year requires fresh tax and tariff checks.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Skatteverket, Skatt på el, historical electricity duty table and Aktuella kommuner | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.skatteverket.se/elskatt` |
| S2 | Ellevio three-phase demand price sheet and worked example, 1 January | `2026-01-01` – `2026-05-31` | `in-force` | `https://www.ellevio.se/globalassets/content/priserabonnemang-pdf/2026/effekt/effekt-16-63a_260101.pdf` |
| S3 | Ellevio decision of 12 May 2026 switching to fuse charging from June | `2026-06-01` – `2026-12-31` | `in-force` | `https://www.ellevio.se/nyheter/nyheter/ellevio-atergar-till-sakringsbaserad-natavgift--ingen-generell-prissankning-eller-hojning/` |
| S4 | Ellevio 2026 historical price tables, monthly charges and peak rules | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.ellevio.se/abonnemang/tidigare-priser-och-abonnemang/` |
| S5 | Ellevio apartment conditions and example | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.ellevio.se/globalassets/content/priserabonnemang-pdf/2026/lagenhet/lagenhet_260101_1.pdf` |
| S6 | Energimarknadsinspektionen, Elhandelsavtal med kvartspris | `2026-01-01` – `2026-12-31` | `in-force` | `https://ei.se/konsument/anvand-el-smartare/elhandelsavtal-med-kvartspris` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

S1. Standard duty 36.0 öre/kWh ex VAT. Qualifying northern reduction 9.6 → 26.4 öre/kWh ex VAT. Including 25% VAT these are 45 and 33 öre/kWh. Determine from the consumption municipality separately from the SE1–SE4 wholesale price area.

| County | Qualifying municipalities for the household assumption |
|---|---|
| Norrbotten, Västerbotten, Jämtland | All |
| Västernorrland | Sollefteå, Ånge, Örnsköldsvik |
| Gävleborg | Ljusdal |
| Dalarna | Malung-Sälen, Mora, Orsa, Älvdalen |
| Värmland | Torsby |
| All others | No reduction |

S2–S5. Ellevio standard three-phase residential monthly fixed SEK including 25% VAT. Separate price lists in exceptional network areas are outside scope.

| Fuse | 16 A | 20 A | 25 A | 35 A | 50 A | 63 A | Transfer öre/kWh | Demand SEK/kW |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Jan–May | 395 | 395 | 395 | 990 | 1515 | 2175 | 7 | 81.25 |
| Jun–Dec | 450 | 590 | 740 | 1130 | 1730 | 2480 | 26 | 0 |

Qualifying apartment throughout 2026: SEK 120/month + 26 öre/kWh, no demand fee. Do not substitute the three-phase villa tariff.

### 3.2 Formula, Calculation Order & Statutory Rounding

- **Official rules**. Under the demand tariff, weight hourly average power by 0.5 from 22:00 up to 06:00 local time and 1 otherwise. Keep at most one highest weighted hour per day. Average the top three on different days of the billing month. Grid SEK = fixed + Q × transfer / 100 + average kW × demand price. For fuse and apartment tariffs omit the last term. Do not add VAT twice. Duty SEK = Q × applicable VAT-inclusive duty / 100.
- **Supplier and product assumptions**. S6 quarter-hour pricing uses actual interval consumption and spot prices plus markup and VAT. Sum interval kWh × applicable öre/kWh / 100 and add any retailer fee with consistent VAT treatment. A consumption-weighted average is an estimate only when measured intervals are absent. A fixed percent reduction or a single peak factor is a scenario, not a guaranteed tariff saving. Round estimated charge components half up to öre as in S2's example, with no universal invoice rounding claim.

### 3.3 Eligibility, Exceptions & Exclusions

Reference network and municipality must both be established separately. Do not apply Ellevio charges nationally. S5 apartment requires shared building facilities and at least three subscriptions on a common connection, max 20 A three-phase or 35 A single-phase. Exclude EV charging on that subscription, detached houses, common-area loads, special tariffs and industrial tax relief. Do not treat a quarter-hour spot price as an hourly demand measurement. Split months across the June change.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

Illustrative supplier 100 öre/kWh including VAT (= 80 ex VAT), no markup or supplier fixed fee. Standard duty except case 4.

1. **Case 1 (S2 example, May 20 A)**. Q = 1,600 kWh, three separate peak days averaging 5.7 kW. Grid 395 + 112 + 463.125 → **SEK 970.13**. Duty 720 and supplier 1600 → **SEK 3,290.13**.
2. **Case 2 (January 16 A)**. Q = 1,000, three 10 kW maxima on distinct dates shifted from day to 22:00, with no other binding peaks. Average drops from 10 to 5. Grid 395 + 70 + 812.50 = **SEK 1,277.50** versus 395 + 70 + 406.25 = **SEK 871.25**. Unchanged supplier plus tax 1450. Demand-only saving **SEK 406.25**.
3. **Case 3 (June 20 A)**. Same Q and peaks as case 1. Grid = 590 + 416 = **SEK 1,006**, no peak charge. Total **SEK 3,326**.
4. **Case 4 (July, illustrative eligible municipality, 25 A)**. Q = 1,000. Using Ellevio as a price assumption, grid 740 + 260 = 1000. Reduced duty 1000 × 0.264 × 1.25 = **SEK 330**. Total **SEK 2,330**, saving SEK 120 versus standard duty.
5. **Case 5 (S5 apartment, December)**. Q = 200. Grid 120 + 52 = **SEK 172**. Duty 90 and supply 200 → **SEK 462**.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-31` | 2026 residential tariffs | `verified-enacted-in-force` | S1–S6 | Recorded official rates for independent review. |
| `2026-12-31` | June cancellation of the Ellevio residential peak fee | `verified-enacted-in-force` | S3–S5 | Separate manually selectable scenarios confirmed. Apartments already lacked peak charges. |
| `2026-12-31` | Tax tier follows wholesale price area | `misread-or-false-alarm` | S1 | Correctly independent. No inference from SE1–SE4 required. |

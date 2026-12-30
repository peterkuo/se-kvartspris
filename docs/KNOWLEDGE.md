# Knowledge — `se-kvartspris`

## 🎯 願景、憲法與真人原話
- M02 能源帳單試算：`se-kvartspris`（瑞典 2026 電費帳單：15 分鐘現貨 `Kvartspris` Nord Pool SE1–SE4 ＋ Ellevio 2026 `Effekttariff` 尖峰功率費 22:00–06:00 五折 ＋ Skatteverket 2026 電力稅 `Energiskatt` ＋ 25% `Moms`），`v001 · Beta`，`(A)` 類 `data-region="SE"`，純離線 `BigInt` 精算。

## 💡 給人看的技術真相與決策依據
- **2026 電力稅調降**：Skatteverket 自 2026-01-01 將標準 `Energiskatt` 由 2025 年 `43.9 öre/kWh` 調降至 **`36.0 öre/kWh`（未稅）**（含 25% moms 為 `45.0 öre/kWh`）；北瑞典 `Norrlandsavdrag` 減免 `9.6 öre`，實付 **`26.4 öre/kWh`（未稅）**（含稅 `33.0 öre/kWh`），本工具於 `SE1` 自動套用並於說明標註 `SE2/SE3` 部分北部市鎮亦適用。
- **Effekttariff 夜間五折**：Ellevio 2026 16–25 A 別墅費率為 `81.25 kr/kW/月`（含 25% moms，取單月最高 3 個不同日期小時尖峰平均，**22:00–06:00 僅計 50% / 0.5×**）＋ 固定費 `395 kr/月` ＋ 傳輸費 `7.00 öre/kWh`；另有公寓方案預設（`120 kr/月`、`26.00 öre/kWh`、`0 kr/kW`）。
- **零浮點與防呆**：全數以瑞典 `öre`（`0.01 SEK`）`BigInt` `HALF_UP` 運算；夜間移轉僅作用於 `Kvartspris` 現貨與 `Effekttariff` 尖峰功率，絕不誤扣 `Energiskatt` 或 `Överföringsavgift`；`0 kWh` 具除零保護；分享預設不夾帶個人用電與費率（default-deny）。

## ⭐ 核心決策與踩坑解法
- `DERIVED_OUTPUT_IDS` 納入 `traceRuleVal` 與全部 14 個衍生讀數／子指標，確保無效草稿同步撤回。

## 📥 近期收件區
- 2026-12-30：完成 `v001 · Beta` 初建、16 組手算 Oracle 與 8 項 R230 探針。

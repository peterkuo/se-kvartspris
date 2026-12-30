# Kvartspris & Effekttariff (`se-kvartspris`)

Sweden 2026 Electricity Bill Calculator comparing **Unshifted Daytime Usage** vs **Illustrative Night-Shifted EV / Appliance Load Scenarios (22:00–06:00)** across Nord Pool bidding zones **SE1–SE4**, with:

- **2026 Skatteverket Energiskatt (Decoupled Municipality Tax Tier)**: `36.0 öre/kWh` excl. moms (`45.0 öre/kWh` incl. 25% moms) standard; `26.4 öre/kWh` excl. moms (`33.0 öre/kWh` incl. 25% moms) municipality-based `Norrlandsavdrag` (`−9.6 öre/kWh`, covering eligible northern municipalities including all of Jämtland, Örnsköldsvik, Ånge, and Sollefteå in **SE2** as well as **SE1** — independently selectable from bidding zone).
- **15-Minute Spot Pricing (`Kvartspris`)**: Nord Pool SE1 Luleå, SE2 Sundsvall, SE3 Stockholm, SE4 Malmö. Shift profiles (`−10% / −20% / −28%` spot and `0.7× / 0.5×` peak weight) are **illustrative load-shifting scenario assumptions**; actual savings depend on real 15-minute Nord Pool prices and the DSO's max 1 peak/day Effekttariff rule.
- **Both 2026 Grid Models Supported**:
  - **Effekttariff (Swedish DSOs / Ellevio Jan–May 2026, 16–25 A Villa)**: `81.25 kr/kW/mo` incl. 25% moms (top-3 monthly hourly peaks, **max 1 peak/day**, **50% weight 22:00–06:00**), `395.00 kr/mo` fixed fee, `7.00 öre/kWh` variable transfer fee.
  - **Ellevio `Säkringsabonnemang` without Peak Fee (effective 1 June 2026)**: `0.00 kr/kW` peak fee, `26.00 öre/kWh` variable transfer fee, and fuse fixed fee `16A: 450 kr/mo`, `20A: 590 kr/mo` (quick-toggle preset), `25A: 740 kr/mo` (plus `120 kr/mo` / `26.00 öre/kWh` apartment preset).
- **100% Local Offline BigInt Math**: Exact Swedish öre (`0.01 SEK`, `HALF_UP`), default-deny privacy sharing, UTF-8 CSV export, and 1-page A4 print.

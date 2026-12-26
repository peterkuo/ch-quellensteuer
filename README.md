# CH Quellensteuer Estimator (`ch-quellensteuer`)

**Live App**: https://peterkuo.github.io/ch-quellensteuer/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable Swiss withholding tax (**Quellensteuer**) estimator and mandatory ordinary tax assessment (**NOV**) threshold checker (`CH` region only).

> **Disclaimer**: For local estimation reference only — not official tax, legal, or financial advice. Calculations use representative 2025–2026 ESTV/cantonal Quellensteuer tariff models for ZH, GE, ZG, BS, BE, and VD alongside the federal CHF 120,000 mandatory NOV threshold (Art. 89 DBG).

## Features

- **6-Canton Quellensteuer Comparison**: Compare estimated withholding tax across **ZG (Zug)**, **ZH (Zurich)**, **BS (Basel-Stadt)**, **GE (Geneva)**, **VD (Vaud)**, and **BE (Bern)** with an interactive SVG comparison chart.
- **Tariff Codes (`A / B / C / H`)**: Supports Single (`A`), Married Sole Earner (`B`), Married Dual Earner (`C`), and Single Parent (`H`), with dependent children (`0–3+`) and church tax (`N / Y`).
- **CHF 120,000 Mandatory NOV Check**: Checks both full-year and part-year annualized gross income (`monthsInCH` 3/6/9/12) against the federal CHF 120,000 mandatory subsequent ordinary assessment (NOV) limit and notes the March 31 deadline.
- **100% Local & Offline**: All inputs stay in browser `localStorage` on your device. Zero runtime CDN dependencies, zero input tracking.
- **Languages**: Supports German (`de`) and English (`en`) UI (`Beta` stage, `(A)`-class `CH` region-specific app).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/ch-quellensteuer/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)

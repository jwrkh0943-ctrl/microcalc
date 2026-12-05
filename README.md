# MicroCalc — Creator & Seller Calculators

Live: https://jwrkh0943-ctrl.github.io/microcalc/

Seven free, no-signup calculators for creator and seller economics. Static HTML/CSS/JS on GitHub Pages;
every calculation runs in the browser and no input is sent anywhere.

| Page | What it answers |
| --- | --- |
| `index.html` | Hub: search, categories, about, how the numbers work, privacy, disclaimer |
| `etsy-fee-calculator.html` | Etsy fees (6.5% transaction, 3% + $0.25 processing, $0.20 listing, Offsite Ads 15/12%) → profit, margin, break-even price |
| `twitch-bits-to-usd.html` | Bits ($0.01 each), Tier 1–3 subs and Prime subs at the 50/60/70% split → monthly and annual payout |
| `tiktok-coins-to-usd.html` | Coins → diamonds → USD under both reported conversion models, with the viewer's real spend |
| `pod-margin-calculator.html` | Print-on-demand contribution, break-even CPA, break-even and required ROAS |
| `youtube-rpm-calculator.html` | Shorts vs long-form revenue, RPM gap and view equivalence, 2026 benchmarks, CPM→RPM |
| `youtube-shorts-payout-calculator.html` | Shorts views → 45% creator share → US withholding → wire fee → FX spread → net KRW, $100 threshold, break-even views |

## Files

Every page and asset sits at the repository root so the site can be updated through the GitHub web
uploader, which cannot create subfolders:

    *.html            seven pages
    style.css         shared design system
    app.js            shared helper (theme, formatting, mobile summary)
    index.js          hub search + category filter
    etsy.js twitch.js tiktok.js pod.js youtube.js yt-payout.js   one engine per calculator
    inter-latin*.woff2  bundled Inter (variable, SIL OFL)
    favicon.svg  og-image.png
    sitemap.xml  robots.txt
    BingSiteAuth.xml  googlef5ff5dbea676c314.html   search-engine verification

## Rates

US seller / retail rates as published in November 2026. Every rate is editable on the page.
TikTok publishes no official coin-to-diamond or diamond-to-USD rate, so both models creators report
are shown rather than one invented number.

YouTube and AdSense figures (45% Shorts / 55% long-form share, $100 threshold, 21st–26th payment
window, 0–30% US withholding, Korea 10% copyright-royalty rate) were checked against the platforms
own pages and the IRS treaty table on 5 December 2026.

## Tests

`tools/qa.py` drives each page in headless Chrome: computed values against independently derived
expectations, console errors, metadata, JSON-LD, internal links and horizontal overflow at 1280/390/320 px.

    python3 -m http.server 8123
    python3 tools/qa.py

## Licence

Code: MIT. Inter typeface: SIL Open Font License 1.1.

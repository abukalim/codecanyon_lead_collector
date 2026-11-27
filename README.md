<div align="center">

<img src="icons/icon128.png" width="96" alt="CodeCanyon Lead Collector icon">

# CodeCanyon Lead Collector

Collect publicly accessible CodeCanyon product comments and export structured research data.

**Comment collection · Keyword filters · Duplicate detection · CSV / JSON / TXT export**

</div>

---

## Why

Reviewing product comments manually can be repetitive. This browser extension provides a compact interface for researching public comments, filtering possible development requirements and exporting records for review.

## Features

- **Collection modes:** All Comments or Potential Clients Only (keyword-based).
- **Role filters:** All commenters, authors or non-author commenters. The latter are not verified buyers.
- **Date filters:** All time, last 24 hours, 7 days, 30 days, 6 months or year.
- **Collection controls:** Set matching lead target, starting match and maximum pages (up to 100).
- **Pagination:** Scan the current page or fetch subsequent comment pages sequentially.
- **Duplicate detection:** Reduce repeated records within a collection session.
- **Progress and stop controls:** Monitor scanned pages and interrupt collection.
- **Results:** Search usernames, comments, roles and dates; sort by date where parseable.
- **Quick actions:** Copy records or suggested emails and open profile or comment links.
- **Exports:** CSV, JSON, TXT and clipboard copying.
- **Local preferences:** Collection settings persist in browser storage; results are held in popup memory.

## Screenshots

| Overview | Features |
|:---:|:---:|
| ![Overview illustration](store/hero.png) | ![Features illustration](store/features.png) |

| Privacy | How it works |
|:---:|:---:|
| ![Privacy illustration](store/privacy.png) | ![Workflow illustration](store/how-it-works.png) |

*These are documentation illustrations, not screenshots captured from a live CodeCanyon session.*

## Install (unpacked / developer mode)

1. Download the repository ZIP or clone it.
2. Extract the files and open `chrome://extensions` in Chrome.
3. Enable Developer mode and click **Load unpacked**.
4. Select the folder containing `manifest.json`.
5. Open a CodeCanyon product Comments page and pin the extension if desired.

## Usage

1. Open the extension on a product Comments page.
2. Select a collection mode, role and age filter.
3. Set target, starting match and page limit.
4. Click **Collect Comments** and keep the popup open until completion.
5. Review results, search or export. Use **Stop** to interrupt collection and **Clear** to remove current results.

## How it works

```text
CodeCanyon product Comments page
        |
        v
collector.js (parse comments, fetch next pages, filter and deduplicate)
        |
        v
popup.js (controls, progress, search and results)
        |
        v
CSV / JSON / TXT / clipboard
```

## Collected fields

Username, role, comment, date, profile URL, source URL, product URL, suggested email and email verification flag. Email suggestions are generated from usernames, not extracted or verified contact addresses.

## Files

| File | Purpose |
|---|---|
| manifest.json | Manifest V3 configuration and permissions |
| collector.js | Comment parsing, pagination and filtering |
| popup.html | Popup structure |
| popup.js | Controls, rendering and exports |
| style.css | Popup styling |
| icons/ | Extension icons |
| store/ | README illustration panels |
| tools/ | Extension packaging script |
| PRIVACY.md | Privacy information |
| STORE_LISTING.md | Store listing draft |
| CHANGELOG.md | Version history |

## Permissions

The manifest requests `activeTab`, `scripting`, `storage`, `downloads` and host access to `https://codecanyon.net/*`. The content script matches product Comments pages. The current export implementation uses browser download links; the downloads permission is declared but not directly used by that implementation.

## Known limitations

- Live extraction has not been verified against the current CodeCanyon website.
- Layout changes, nested replies and dynamically loaded comments may cause missed records.
- Keyword matches do not establish purchase intent or confirmed client status.
- Date parsing and role identification are heuristic; sorting may not work for relative dates.
- The auto-load option fetches next pages; it does not implement actual scrolling.
- The requested target is not guaranteed. Results are not persistently saved after closing the popup.
- Suggested Gmail addresses are unverified guesses; do not treat them as contact details.

## Privacy

See [PRIVACY.md](PRIVACY.md). Follow applicable privacy laws and platform terms. No automated messages are sent.

## Disclaimer

Independent project, not affiliated with or endorsed by CodeCanyon or Envato.

## License

No license is included. All rights remain with the respective copyright holder unless a license is added.

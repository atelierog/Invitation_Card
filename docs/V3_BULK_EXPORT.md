# V3 Bulk PNG Export — implementation notes

- V2 invitation designer remains the existing page and renderer; no backend or external library added.
- Bulk names are entered one per line or imported from TXT/CSV (first column).
- Up to 100 recipients are processed sequentially to limit memory pressure on phones.
- Each PNG reuses the existing V2 Canvas renderer, current selected quality (2×/3×), dimensions, fonts, background and layout.
- Files are named from the full recipient name; invalid filesystem characters are removed; duplicate names receive ` (2)`, ` (3)`, etc.
- Individual PNG downloads and a ZIP download are available after generation.
- ZIP archive is assembled locally with UTF-8 filenames and stored (uncompressed) entries; no JSZip or network dependency.
- Current recipient field is restored after batch generation.
- Photo OCR/name extraction is not included in this export implementation; names can be pasted or imported from a text/CSV file.
- Test in a real browser before merging/deploying. In particular, verify ZIP extraction on Windows/Android and batch generation on a phone.


## Invitation design refinements

- Added heading weight, italic, letter-case, letter-spacing, and body-text weight controls.
- Event information is now structured into labelled DATE, TIME, VENUE, DRESS CODE, and RSVP rows instead of displaying an unlabeled text list.
- ISO dates entered as YYYY-MM-DD are displayed in a readable weekday/day/month/year format. Free-form date strings remain unchanged.
- Added a second visual divider before the event-detail block to strengthen invitation hierarchy.


## Android test deployment

- Cloudflare Pages test project: `invitation-card-v3-android-test`.
- This project tracks only `feature/v3-bulk-png-export`; it is separate from the existing production site.
- Android validation checklist: preview layout, heading/body emphasis, event-detail labels, single PNG download, CSV/TXT batch generation, ZIP extraction in Android Downloads.

# Project memory

## Product intent & audience

- MediChain: medicine/medicine-batch tracking app across a supply chain — Manufacturer, Distributor, Pharmacy portals, plus a public Verify page and QR label feature.
- Core entities: batches (with tablet-sheet counts, holders, expiry dates), custody transfers, validation proofs with file attachments.
- Audience: supply-chain stakeholders needing traceability + consumers verifying medicine authenticity via QR.
- Deployed originally at medichain-frontend-d-3ap8.bolt.host; workspace was a blank template, so app source was rebuilt here with a fresh database (original backend not in this project).
- Medicine Scanner feature: end-to-end photo-based medicine registration via OCR, feeding real batches into the same Supabase pipeline.

## Brand personality & voice

- Trustworthy, modern, health-tech oriented; clean and professional rather than playful.

## Visual design & UX direction

- Modern cyan-to-teal palette: glowing accent buttons, cyan-tinted glass cards, subtle background glow.
- Status pills: teal (in date), amber (expiring soon), rose (expired) — problem states pop visually.
- Cards lift slightly on hover; dashboard uses stat cards ("Total batches", "Tablet sheets", "Expiring soon", "Expired") plus batch cards showing sheet count, current holder, expiry countdown, and proof status.
- Photo proofs show as thumbnails; documents open in a new tab.
- Scanner page uses the same design language; prominent teal "Scan Medicine" buttons on dashboard top, homepage (below batch-code lookup), and top nav "Scanner" item.
- Scanner UX: Take Photo (mobile camera) / Upload Photo options → image preview → scan with live OCR progress bar → editable extracted fields (dates auto-normalized) → success message with links to distributor portal and dashboard; collapsible raw scanned text section.

## Decisions, constraints & rationale

- Built with Vite + React + Tailwind; stick to existing stack (see `.bolt/prompt`) — only added routing, QR, and tesseract.js (OCR) packages, which features require. Tesseract.js loads engine/language data from CDN, no manual asset setup.
- Uses `@/` path alias for imports.
- Dashboard seeded with ~35 demo tablet-sheet batches (11,983 sheets total) per user request for 30–40 batches.
- Proof uploads: Photo / Document / Other file with description; 10 MB limit; stored in a storage bucket with DB tables for batches, custody transfers, and validation proofs.
- Proof counters surface on dashboard cards and each batch's Verify page.
- Scanner: OCR extracts Medicine Name, Batch Number, Manufacturer, Manufacturing Date, Expiry Date, Dosage; all fields editable pre-save; saves into the existing Supabase batches table (becomes a normal QR-tracked batch). Explicit constraint: no changes/removals to existing pages, tables, or functionality.

## Open questions & assumptions

- Original deployed app's backend isn't in this project; rebuilt database/schema may differ from production — confirm whether migration of real data is needed.
- Demo batch data is placeholder; real data source unconfirmed.
- Exact color palette not yet user-validated; may need adjustment after review.
- 10 MB proof size limit is an assumed default; confirm acceptable limits and accepted file types.
- OCR accuracy depends on photo quality; acceptable failure/low-confidence handling unconfirmed — user may want guided capture tips or better date parsing.
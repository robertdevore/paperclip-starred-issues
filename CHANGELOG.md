# Changelog

## 0.1.3 — 2026-12-28

- Replace the unsupported issue header slot with a **Star issue** toolbar button and a company-scoped **View starred** link.
- Load issue summaries in batches of 50, preserve star order and omit issues the viewer cannot read.
- Cancel outstanding requests when switching companies.
- Update the Paperclip SDK to 2026.1221.0, Vitest to 4.1.12 and Vite to 7.3.8. Fix Rollup JSON imports and UI output paths.

## 0.1.2 — 2026-10-12

- Update the Paperclip SDK to 2026.1012.0.
- Preserve per-user stars, board-authenticated routes, the issue header toggle, and native issue list integration. The host extensions documented in the README remain required.

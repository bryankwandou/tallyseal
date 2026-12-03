# Tallyseal

Research form builder with tamper-evident responses. Each response stores server time, schema version and hash, a SHA-256 of its canonical JSON, and a chain hash SHA-256(previous chain hash + response hash). A public page recomputes the chain and reports UTUH (intact) or RUSAK (broken).

- Form: /f/<slug>, verification: /v/<slug> (JSON: /api/f/<slug>/verifikasi)
- Dashboard: /dasbor (summary, individual, table, CSV/JSON export with checksum, settings, editor)
- Health: /api/health, version: /api/versi
- Tests: npm test. Build: npm run build.
- program/: Pinocchio program for Solana devnet anchoring (not deployed yet).

Secrets live only in Vercel env vars.

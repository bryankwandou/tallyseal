# Tallyseal

Research form builder with tamper-evident responses. Production: https://tallyseal.vercel.app

Every response is stored with the server time, the schema version it answered and that schema's hash, a SHA-256 of its canonical JSON (`hash_isi`), and a chain hash `SHA-256(previous chain hash + hash_isi)`. Live and test responses form separate chains per form. The response table is append-only, enforced by a database trigger. A public page recomputes every chain and reports UTUH (intact) or RUSAK (broken). When anchoring is configured, the hashes also go to Solana devnet.

| Path | Purpose |
|---|---|
| `/f/<slug>` | Public form (`?lang=id`, `?uji=1` marks a test response, `?isi.<id>=` pre-fills) |
| `/v/<slug>`, `/api/f/<slug>/verifikasi` | Public verification (`?id=&hash=` checks one response, `?onchain=1` compares with devnet) |
| `/dasbor` | Dashboard: forms, editor, responses (summary / individual / table), settings, verification, crash log, users, profile |
| `/api/form/<id>/ekspor?format=csv\|json&uji=1&checksum=1` | Export with hashes; `X-Checksum-SHA256` header |
| `/api/health`, `/api/versi` | Health (DB, devnet RPC, anchor balance) and deployed commit |

The SUS questionnaire (`/f/sus-2361021`) is seeded from `lib/template/sus.ts`. Its score comes only from the scoring config (reverse-code even items, add −1 per item, multiply the sum by 2.5). `tests/mesin.test.ts` checks that against the standard formula on 200 random answer sets.

## Checking an export yourself

```
node scripts/verifikasi-ekspor.mjs tallyseal_<slug>_dengan-uji.json
```

The script prints the file's SHA-256, then recomputes every response hash and chain hash and compares the final hash with the server's.

## Development

`npm test` (21 unit tests), `npm run build`. The Solana program lives in `program/`: `cargo test`, `cargo build-sbf`. The LiteSVM test needs `TALLYSEAL_AUTHORITY=<keypair path>`. Secrets live only in Vercel env vars (`DATABASE_URL`, `ADMIN_USER`, `ADMIN_PASS`, `SESSION_SECRET`, `IP_SALT`, `SOLANA_*`).

## Compared with Google Forms

| Feature | Status | Notes / evidence |
|---|---|---|
| Required questions with per-question red error, scroll to first error | Same | screenshots 03, 12 |
| Linear scale (range and end labels set in the editor), phone layout | Same | screenshot 04 |
| Short answer, paragraph, multiple choice, checkboxes, dropdown, grids, date, time | Same | `components/Editor.tsx` |
| Number and email types | Google uses validation rules instead; here they are separate types | |
| "Other", shuffle options, response validation (length, regex, number range, checkbox count) | Same | `lib/mesin.ts`, tests |
| Sections and "go to section based on answer" | Same | SUS screening question, tests |
| Confirmation page | More: response ID, server time, SHA-256 receipt | screenshot 05 |
| Duplicate-submission control | Different: idempotency key, per-network rate limit, optional one per device (cookie). Google can limit to one response per Google account; there is no account-bound limit here | |
| Response summary with charts, individual view, table | Same | screenshots 13, 14, 06 |
| CSV export | Same, plus JSON, hashes and a file checksum | `ekspor_uji.csv`, `verifikasi_lokal.txt` |
| Timestamps | Server time, inside the hash, so it cannot be edited unnoticed | |
| Accepting responses switch, close date, response limit | Same | |
| Tamper evidence and public verification | Google has none | `/v/sus-2361021` |
| File upload, email notifications, collaborators, Google Sheets link, quizzes with answer keys | Not available | needs storage or email services that this project does not have |
| Password reset by email | Not available; the super-admin resets passwords from the Users page | |

## Mentor design guideline compliance (`pedoman design.txt`)

| Item | Status |
|---|---|
| English default UI, multilingual (EN/ID), language stored per response | Done |
| No emoji, no pill-with-status-dot badges, plain copy | Done |
| Dark mode, `prefers-reduced-motion` honoured, motion with a purpose (card entry, progress bar, confirmation tick, chart growth, chain demo) | Done |
| Folder in `E:\000VSCODE PROJECT MULAI DARI DESEMBER 2025`, unique name, two-colour SVG logo, public repo, new Vercel project | Done |
| Interactive landing page | Done (live hash-chain demo). A side-by-side comparison with splicecraft.vercel.app was not run |
| Leaked keys or passwords | None in the repo; secrets only in Vercel env |
| Solana devnet integration, no airdrop | Anchoring code and program are written; program deployed to devnet as 8adGEvSW3VP45uULqdZuBZuXQLx7q841htESdpHCb1bz |
| Tested on many devices and browsers | Partly: Chrome desktop (1366 px) and phone (390 px). Firefox and WebKit not run |
| Walkthrough video | Not done |
| 3× review-and-iterate with design-taste ≥ 95, 100-rule checklist | Not done; no score is claimed |
| 500 skills, 20 inspiration sites, 3D animation libraries, skiper-ui | Not done; not needed for a research form |
| Hackathon, pitch deck, marketing video, new startup idea, GROQ, Turnitin target | Skipped, unrelated to this form |

## Security review (short)

- Passwords: scrypt (N=16384) with a per-user salt. Sessions: random 32-byte token, only its SHA-256 is stored; cookie is httpOnly, Secure, SameSite=Lax.
- CSRF: every authenticated change needs a header token derived from the session (HMAC), plus an Origin check. Login and registration check Origin only.
- Rate limits: 8 failed logins per email and 30 per IP per 15 minutes. 40 submissions per network per form per 10 minutes. Request bodies capped at 100 KB.
- Access control: every form route goes through `formMilik`, which returns not-found unless the signed-in user owns the form. Crash log and Users pages are super-admin only.
- Data: IP addresses are stored only as an HMAC. Crash logs scrub connection strings, tokens and key arrays, and never include answers.
- The CSV export prefixes cells that start with `= + - @` so spreadsheets do not run them as formulas.
- Known limits: owner-supplied regex patterns are capped at 200 characters but are not ReDoS-proof; the cost falls on that owner's own form. The one-per-device limit is a cookie and can be bypassed.

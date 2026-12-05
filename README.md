# Tallyseal

Free form and questionnaire builder with tamper-evident responses. No ads. Production: https://tallyseal.vercel.app

Each response is stored with the server time, the form version it answered and that version's hash, a SHA-256 of its canonical JSON (`hash_isi`), and a chain hash `SHA-256(previous chain hash + hash_isi)`. Live and test responses form separate chains per form. The response, version and anchor tables are append-only, enforced by database triggers. A public page recomputes every chain and reports whether it is intact. When anchoring is configured, the hashes also go to Solana devnet.

## What it does

- Editor: 16 question types (short answer, paragraph, multiple choice, checkboxes, dropdown, linear scale, star rating, ranking, choice grid, checkbox grid, date, time, number, email, phone, website link) plus text blocks, sections, skip logic, "Other", shuffled options, validation rules, required questions.
- Templates: blank, System Usability Scale, customer feedback, event registration, course evaluation, expert validation (I-CVI), Likert scale.
- Scoring from configuration: reverse-scored items, totals, subscales, I-CVI proportions.
- Sharing: link, QR code (SVG and PNG), embed code, share buttons. Pre-filled links with `?isi.<id>=`.
- Settings: accepting responses switch, open date, close date, response limit, one response per device, redirect to your own https page after submitting.
- Summary: Net Promoter Score for any 0 to 10 scale, average rank and first-place count for ranking questions.
- Responses: summary charts, one-by-one view, table, CSV and JSON export with hashes and a file checksum.
- Owners can delete a form or their whole account. Sealed responses stay in the evidence log but are detached from the account and no longer shown.
- English and Indonesian interface, light and dark theme.

| Path | Purpose |
|---|---|
| `/f/<slug>` | Public form (`?lang=id`, `?uji=1` marks a test response, `?sematan=1` for embeds) |
| `/v/<slug>`, `/api/f/<slug>/verifikasi` | Public verification (`?id=&hash=` checks one response, `?onchain=1` compares with devnet) |
| `/dasbor` | Dashboard: forms, editor, responses, share, settings, verification, profile |
| `/api/form/<id>/ekspor?format=csv\|json&uji=1&checksum=1` | Export with hashes; `X-Checksum-SHA256` header |
| `/api/health`, `/api/versi` | Health (DB, devnet RPC, anchor balance) and deployed commit |

## Checking an export yourself

```
node scripts/verifikasi-ekspor.mjs tallyseal_<slug>_dengan-uji.json
```

The script prints the file's SHA-256, recomputes every response hash and chain hash, and compares the final hash with the server's.

## Development and tests

- `npm test`: unit tests for scoring, validation and the hash chain. `npm run build`.
- `py -3.12 docs/uji_landing.py docs/bukti`: landing page in Chromium, Firefox and WebKit, desktop and phone.
- `py -3.12 docs/uji_lintas_browser.py`: form, verification and dashboard pages in three browser engines.
- `node scripts/uji-akses-lintas-akun.mjs`: a second account cannot read, edit, export or delete someone else's form. The test accounts delete themselves at the end.
- `py -3.12 docs/rekam_produk.py`: records the product tour and the landing screenshots from a real sign-up, then deletes that account.

The Solana program lives in `program/` (`cargo test`, `cargo build-sbf`). Secrets live only in Vercel environment variables (`DATABASE_URL`, `ADMIN_USER`, `ADMIN_PASS`, `SESSION_SECRET`, `IP_SALT`, `SOLANA_*`).

## Not available

File upload, email notifications, collaborators, spreadsheet sync and quizzes with answer keys. Password reset is done by the site administrator from the Users page.

## Security

- Passwords: scrypt with a per-user salt. Sessions: random 32-byte token, only its SHA-256 is stored; cookie is httpOnly, Secure, SameSite=Lax.
- CSRF: every authenticated change needs a header token derived from the session, plus an Origin check.
- Rate limits on login and submissions; request bodies capped at 100 KB.
- Access control: every form route goes through `formMilik`, which returns not-found unless the signed-in user owns the form.
- IP addresses are stored only as an HMAC. Crash logs scrub connection strings and tokens and never include answers.
- CSV export prefixes cells that start with `= + - @` so spreadsheets do not run them as formulas.

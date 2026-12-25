# Operation Date Night — Department of Romantic Affairs (DRA)

An absurdly bureaucratic, interactive, multi-stage date invitation portal combining mid-century federal stationery, terrible modern web UX, inside-joke mini-games, real email OTP verification, a companion fictional federal webmail site, and **Agent Honk** — an in-universe Desktop Goose virus (*Operation Waterfowl-07*).

> **Disclaimer:** Completely fictional agency. Zero real U.S. government affiliation, zero real tracking cookies, zero copyrighted lyrics bundled.

---

## ✨ What's Included (12 Stages + Extras)

| Stage | Dept | Experience |
|---|---|---|
| 01 · Portal Intake | `DRA` | Fictional federal portal, backlog ticker (paperwork jokes only!), multi-step **Cookie Consent Nightmare**, stuck-at-99% fake loader |
| 02 · Application Form | `DRA` | Form `DRA-1040-R`, absurd password rules, **Unsolicited Newsletter Popup**, fake `HTTP 418` routing error |
| 03 · Terms & Conditions | `FBDA` | **3,300+ word** scrollable legal document + original humorous interlude + hidden verifiable clause (`PRETZEL-7`) |
| 04 · CAPTCHA | `FDSA` | 3 checks: shared-memory image grid (with first-attempt recalibration joke), stubborn 97% slider, "Are You A Goose?" waking up **Agent Honk** |
| 05 · Email OTP Check | `FDSA` | Mandatory 6-digit single-use OTP verification via included **Cloudflare Worker + KV + Resend** backend (zero silent bypass!) |
| 06 · Knowledge Exam | `OEC` | Strictly rejects wrong answers (never advances!), sarcastic feedback, progressive hints, **Terms Look-Back Question** with modal reference |
| 07 · Micro-Certification | `OUAP` | Exact **`12×12` CSS pixel checkbox**, plus magnifying loupe & `ADA-LOVE` accessible size accommodation |
| 08 · Bureaucratic Maze | `DSL` | **Scary-Maze-style `<canvas>` mouse maze** (3 escalating levels), segment collision detection (anti-tunneling), thumb-offset touch steering, arrow-key mode, configurable meme reveal |
| 09 · Clearance & **CODE HONK** | `OUAP` | **44 interdepartmental notifications** + full **Agent Honk Goose Virus raid** (waddling, muddy footprints, honks, button-blocking sticky notes & memes, cursor interception!) |
| 10 · Gift Apology Memo | `GDRL` | Formal delayed-gift memorandum with internal-investigation stamp, customizable photo frame, signature, and sincere apology |
| 11 · Date Authorization | `FBDA` | **YES / Evasive NO Decision Panel** (clamped inside arena, dodges pointer/hover/click/touch/focus/right-click, escalating excuses, **no decline shortcut button**) |
| 12 · Approved! | `B-00` | Warm gilded visual shift, confetti, bow-tie Agent Honk, personalized **Official Approval Certificate**, stats/achievements, interactive **Date Voucher Planner** + copyable/printable receipt |

**Extras:**
- **Agent Honk (`src/core/goose.js`)**: Custom SVG goose virus with Web Audio honk, footprints, feather puffs, button-blocking sticky notes & memes, *R.E.P.O.*-duck style click interception, crumb bribery, and containment controls.
- **CLIPPY-GS1**: Corner chatbot giving spectacularly unhelpful bureaucratic replies.
- **Bureau B-00**: Hidden footer easter egg revealing a sincere unredacted message.
- **11 Hidden Commendations** (achievements), persistent `localStorage` progress, global mute button, and **Calm Mode** accessibility toggle.

---

## 📁 Folder Structure

```text
valery/
├── index.html                 # Main SPA shell
├── CNAME.example              # Copy to CNAME for custom domain on GitHub Pages
├── .nojekyll                  # Clean GitHub Pages static serving
├── package.json               # Test scripts (Node >= 20)
├── styles/                    # Layered CSS design system (tokens, base, components, stages, goose)
├── config/                    # ★ ALL customization lives here!
│   ├── index.js               # Unified loader + {{token}} interpolator
│   ├── personal.js            # Names, nicknames, gift apology, secret note, date ideas
│   ├── copy.js                # Departments, stages, cookies, newsletter, loaders, NO button
│   ├── terms.js               # 3,300+ word Form DRA-TC + interlude + hidden clause
│   ├── games.js               # CAPTCHA, Exam Q&A/hints, Tiny Checkbox, Maze levels
│   ├── notifications.js       # 44 notifications + CLIPPY-GS1 chatbot lines
│   ├── goose.js               # Agent Honk behavior, sticky notes, barks
│   ├── media.js               # Relative image/meme/sound paths
│   └── api.js                 # OTP Worker URL + feature flags
├── src/
│   ├── app.js                 # Orchestrator & navigation
│   ├── core/                  # state, audio, ui, achievements, annoyances, goose, noButton
│   ├── games/                 # Pure unit-testable mazeEngine, examEngine, captchaEngine
│   └── stages/                # One focused module per stage (12 files)
├── assets/
│   ├── images/                # DRA seal + replaceable placeholder SVGs
│   └── sounds/                # Optional custom SFX overrides
├── worker/                    # Real Email OTP Backend (Cloudflare Worker + KV + Resend)
└── tests/                     # Node built-in automated test suite (17 tests)
```

---

## 🚀 Quick Start (Local Development)

Zero build step required! Just serve the directory over HTTP:

```bash
# Option 1 (Python)
python3 -m http.server 8080

# Option 2 (Node)
npm run dev
```

Open **http://localhost:8080/**.

To run the automated test suite (requires Node 20+):
```bash
npm test
```

> **Tip for testing stages directly:** Temporarily set `allowStageQueryJump: true` in `config/api.js` and visit `http://localhost:8080/?stage=decision` (or `maze`, `clearance`, `approved`, etc.). Set it back to `false` before sending her the link!

---

## 🎨 Customization Guide (`config/`)

You **never** need to touch application code in `src/` to personalize the site!

### 1. Personalization Checklist (search for `TODO_PERSONALIZE`)
- `config/personal.js`: Update `applicantName`, `senderName`, `insideJokes`, **`giftApology.delayReason`** (we intentionally left it blank rather than inventing why the gift was late), `secretBureauNote`, and `approval.dateIdeas`.
- `config/games.js`: Replace the sample Relationship Exam questions with your real inside jokes, quotes, and shared memories.
- `config/media.js` + `assets/images/`: Replace placeholder SVGs with your real photos/memes (see [`assets/images/README.md`](./assets/images/README.md)).

### 2. Updating Terms & Conditions + Look-Back Clause
Edit `config/terms.js`:
- Keep `hiddenClauseCodeWord` matched inside the `highlightClause` text **and** in `games.exam.questions` (`acceptedAnswers`). Automated test `npm test` checks this cross-reference automatically!
- `customInterlude` holds an **original humorous interlude**. You may replace those lines with any custom text or lyrics you have rights to use.

### 3. Adding Custom Sounds (Optional)
All SFX (including Agent Honk's dual-oscillator honk!) work automatically via Web Audio API with zero audio files. To override any sound, place an `.mp3`/`.wav` in `assets/sounds/` and update `config/media.js -> sounds`.

### 4. Tuning Annoyances & Agent Honk
- Toggle features individually in `config/api.js -> features` (`cookieNightmare`, `newsletterPopup`, `fakeLoaders`, `fakeHttpErrors`, `chatbot`, `timedNotifications`, `gooseVirus`, `secretBureauB00`, `soundEffects`).
- Tune Agent Honk's sticky notes, `maxActiveNotes`, `leaveFootprints`, and `allowDecoyCursorHijack` in `config/goose.js`.
- Tune the evasive NO button's radius, excuses, and escalation warnings in `config/copy.js -> noButton`.

---

## 📧 Real Email OTP Verification Setup

Real 6-digit email verification uses the included **Cloudflare Worker + KV + Resend** backend in [`worker/`](./worker/README.md).

1. Follow [`worker/README.md`](./worker/README.md) to create a Cloudflare KV namespace, set `ALLOWED_ORIGINS` & `FROM_EMAIL`, add `RESEND_API_KEY` as a Worker secret (`wrangler secret put RESEND_API_KEY`), and deploy.
2. Paste your deployed Worker URL into `config/api.js`:
   ```js
   otpEndpoint: 'https://dra-otp-worker.your-subdomain.workers.dev',
   devPreviewMode: false,
   ```
3. **Never** put `RESEND_API_KEY` in any frontend file!

**Security built into `worker/src/index.js`:**
- CSPRNG 6-digit codes stored **SHA-256 hashed** in KV (never plaintext)
- Automatic 10-minute expiration (`OTP_TTL_SECONDS`)
- Single-use deletion immediately on successful verification
- Attempt lockout (`MAX_VERIFY_ATTEMPTS = 5`)
- 60-second resend cooldown & hourly IP rate limiting
- Strict CORS allowlist & zero PII logging

---

## 🌐 Deploying to GitHub Pages (+ Custom Domain)

1. Push this repository to GitHub (make sure `CNAME` is configured if using a custom domain).
2. Copy `CNAME.example` → `CNAME` and put your domain (e.g. `date-auth.yourdomain.com`).
3. In GitHub repo **Settings → Pages**:
   - Source: **Deploy from a branch**
   - Branch: `main` / `/ (root)`
   - Save, and add your Custom Domain + enable **Enforce HTTPS**.
4. At your DNS provider, create a `CNAME` record pointing `date-auth` to `<your-github-username>.github.io`.
5. Update `ALLOWED_ORIGINS` in `worker/wrangler.toml` to include `https://date-auth.yourdomain.com` and redeploy the Worker.

---

## 🧪 Automated Test Coverage

Run `npm test` (Node 20+). Tests cover:
- `tests/config.test.js`: Terms/Exam cross-reference (`PRETZEL-7`), 3,000+ Terms word count, 40+ notifications, zero competing-applicant jokes, all local asset paths exist, `devPreviewMode: false`.
- `tests/mazeEngine.test.js`: Bounds, wall hits, fast-sweep anti-tunneling, Level 1 solvable path.
- `tests/examEngine.test.js`: Strict wrong-answer rejection, whitespace/case normalization, progressive hint unlock, CAPTCHA recalibration & slider tolerance.
- `tests/noButton.test.js`: Unified config schema & boundary clamping across 120 random vectors.
- `tests/worker.test.js`: OTP lifecycle, hashed KV storage, cooldown `429`, CORS `403`, single-use replay rejection, attempt lockout, expiry handling.

---

## 🛠 Troubleshooting

- **Email OTP buttons disabled:** `config/api.js -> otpEndpoint` is empty. Deploy `worker/` and paste the URL (or temporarily set `devPreviewMode: true` locally only — never in production!).
- **CORS error on email request:** Confirm your exact frontend origin (including `https://`, no trailing slash) is listed in `worker/wrangler.toml -> ALLOWED_ORIGINS` and redeploy.
- **No sound playing:** Browsers require a first click before unlocking Web Audio API, and check that the top banner says `SFX On`.
- **Stuck on old progress:** Click `↺ Reset Case File` in the left sidebar or clear `localStorage` key `dra_case_file_v1`.

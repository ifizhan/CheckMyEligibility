# Check My Eligibility

Check My Eligibility has a responsive Ionic dashboard, a scholarship eligibility pre-check, and an Express REST API for scholarship scam screening. It also links to the [National Scholarship Portal](https://scholarships.gov.in/) and [Karnataka’s Seva Sindhu portal](https://sevasindhu.karnataka.gov.in/).

## Development progress

- Implemented the light dashboard, bilingual login and registration, Neon-backed sessions and profiles, a searchable opportunity catalog and saved library with application tracking. The PM-USP CSSS fresh application pre-check and URL and message scam screening are also available.
- The pre-check uses published Ministry of Education guidelines and the 2025–26 FAQ. It runs in the browser and keeps answers in memory. Consult the official portal for current application rules and deadlines.
- The catalog starts with PM-USP CSSS and Yuva Nidhi. Both have bilingual pre-checks. The Yuva Nidhi check covers the published 2022–23 cohort and directs users to the official portal to verify current conditions. Expand the catalog with verified records and criteria before offering broader coverage.
- Email verification and password reset are implemented. Live email delivery requires a configured Resend sender. Google sign-in, provider-delivered reminders, document uploads, public deployment, and Android packaging are still pending.

## Account email

Set `RESEND_API_KEY`, `RESEND_FROM` (an address on a domain verified in Resend), and `APP_URL` (the origin users open). Run `npm run db:init` and restart the server. Users can request a verification email from their profile and request password recovery from the sign-in screen. Recovery is available once the account email is verified.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
npm test
npm run build
```

Open http://127.0.0.1:5173/#login. The Vite build writes the website to `dist`. Express serves the API alongside the frontend in development.

## Scam screening

The scam checker works independently of the database and does not store submissions.

Submit JSON with `kind` set to `url` or `message` and the text in `value`. The API checks URL structure, selected official hostnames and suspicious wording. The server does not visit destinations or store submissions. The English assessment is returned with warnings, checks and precautions. The surrounding dashboard supports English and Kannada, and the message detector has limited Kannada rules.

The URL checker also runs a logistic-regression classifier trained on lexical URL features. It uses the warning threshold as a secondary signal and does not expose the output as a calibrated probability. Certificate inspection, redirects and reputation are not checked. The API uses an in-memory development rate limiter. Set up shared rate limiting before a public rollout.

The classifier uses the [PhiUSIIL Phishing URL Dataset](https://archive.ics.uci.edu/dataset/967/phiusil%2Bphishing%2Burl%2Bdataset) by Arvind Prasad and Shalini Chandra, licensed under CC BY 4.0. It extracts features from the URL string without visiting the submitted site. The split holds out registrable domains and uses no provided dataset-wide features. Run `node ml/train.mjs path/to/PhiUSIIL_Phishing_URL_Dataset.csv` to reproduce the model and metrics.

On 44,662 held-out samples, phishing precision was 100%, recall was 62.1%, and F1 was 0.767. The confusion matrix contained 11,170 true positives, 26,687 true negatives, 0 false positives, and 6,805 false negatives. These measurements describe the benchmark, not live performance or scholarship-specific accuracy.

## Library, guidance and catalog administration

- Saved users can update application status, mark known documents ready, and set reminder dates. Download the calendar file and import it into a compatible calendar to receive alerts. This version does not send SMS or push notifications.
- The guide links to official references. Browser voice recognition and read-aloud require language support on the device. Set server-side `OPENAI_API_KEY` and `OPENAI_MODEL` to enable optional generative answers for signed-in users. The guide can search its reference notes without these settings.
- Set `ADMIN_ACCOUNT_ID` to the UUID of an existing administrator account. Its profile shows the catalog administration page. Only that account can change publication status, deadlines, and verification dates.

## Release dependencies

- Verified opportunity records need official rule citations, verification dates and a review process before publishing an eligibility assessment.
- Screenshot text extraction needs an OCR integration. Expand the guide's verified reference notes for additional opportunities. Live URL inspection requires an isolated service with validated DNS and redirects.
- Accounts and cross-device features need an identity provider, verified email delivery and per-user access controls in Neon. Document storage needs private object storage and file validation. Reminders need a scheduler, SMS and push providers, consent and delivery testing.
- A Vercel release needs a linked project and a production smoke test of the frontend and API. An Android release needs a Capacitor project, an HTTPS API origin, Android tooling and signing credentials.

GraphRAG, graph neural networks, autoencoders, advanced OCR, autofill, application and essay assistance, scholarship planning and conflict detection, eligibility gap analysis, document expiry automation, and expanded language and geographic coverage are future enhancements.

## Neon Postgres

Open the existing CheckMyEligibility project in the [Neon console](https://console.neon.tech/app/org-shiny-sea-92381125/projects) and select **Connect**. Copy the connection string into a local `.env` file as `DATABASE_URL`, using `.env.example` as a template. Keep the secret out of source control and frontend environment variables.

```sh
npm run db:check
npm run db:init
```

The initialization command creates the opportunity, account, session and saved opportunity tables. It adds the starter catalog entries if they are missing. The `GET /api/opportunities` endpoint returns published records with verification dates and official source links. The `/api/account` endpoint handles account and library operations. Only publish records after checking their sources.

Set `DATABASE_URL` in the server environment when deploying. The account and library APIs require read and write access to their tables. Schema initialization requires a role with schema permissions. See the [Neon connection guide](https://neon.com/docs/connect/connect-from-any-app).

If the local network cannot resolve the Neon SQL endpoint, set `NEON_DNS_SERVERS=1.1.1.1,8.8.8.8` in your local `.env`. This changes DNS resolution for Neon requests made by the app. TLS still verifies the Neon hostname.

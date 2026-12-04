# Check My Eligibility

Check My Eligibility has a responsive Ionic dashboard, a scholarship eligibility pre-check, and an Express REST API for scholarship scam screening. It also links to the [National Scholarship Portal](https://scholarships.gov.in/) and [Karnataka’s Seva Sindhu portal](https://sevasindhu.karnataka.gov.in/).

## Development progress

See [PROJECT_STATUS.md](PROJECT_STATUS.md) for the 42-feature release checklist.

- Implemented the light dashboard, bilingual login and registration, Neon-backed sessions and profiles, a searchable opportunity catalog and saved library with application tracking. The PM-USP CSSS fresh application pre-check and URL and message scam screening are also available.
- My Profile now has separate view/edit states, category-aware completion, an adjustable square photo crop before private upload, searchable occupation and existing-benefit choices, multi-category student/farmer/worker/enterprise sections, structured education and eligibility fields, all Indian states/Union Territories, and dependent Karnataka districts. It explains that answers are used for matching and are never automatically submitted to providers. Existing profile JSON remains backward compatible.
- The simplified home screen leads with Find Benefits for Me. Its authenticated eligibility engine checks saved profile information across scholarships and schemes, asks only missing encoded-rule questions, separates eligibility from application availability, and never promotes a category-tag match to an eligibility decision.
- The authenticated interface now has four primary destinations: Home, Explore, My Activity and My Profile. Explore separates scholarships from government schemes, while My Activity groups saved opportunities, applications, documents, reminders/calendar and future-opportunity discovery. A single Help & voice control progressively reveals read-aloud, voice commands and cross-page step-by-step guidance.
- A proactive next-step banner now connects login/onboarding, guided profile completion, automatic personalized eligibility, availability-grouped results, document review, official application guidance and application tracking. Guidance is optional, account-specific and spoken only when the user enables it.
- The pre-check uses published Ministry of Education guidelines and the 2025–26 FAQ. It runs in the browser and keeps answers in memory. Consult the official portal for current application rules and deadlines.
- The live catalogue contains 25 reviewed records: 22 scholarships and 3 schemes. It includes the current 2026-27 NSP batch, PM-USP CSSS, Yuva Nidhi, DAAD EPOS and other reviewed opportunities. A further 107 explicitly named programmes from the development specification are stored as unpublished discovery candidates pending individual official-source and current-cycle verification. PM-USP CSSS, Yuva Nidhi, DAAD EPOS and Erasmus Mundus have bilingual pre-checks.
- New accounts confirm the terms and privacy notice, then choose a profile category. During the no-domain pilot, password sign-in works without falsely marking the address verified. Set `REQUIRE_EMAIL_VERIFICATION=true` only after a Resend sending domain is verified; until then, regular users cannot rely on email password recovery.
- Email verification and password reset are implemented. Live email delivery requires a configured Resend sender. Google sign-in remains optional. Email and web push reminders, private document uploads, Android local reminders, and a debug APK are implemented; public deployment, physical-device verification, and release signing remain.

## Account email

Set `RESEND_API_KEY`, `RESEND_FROM` (an address on a domain verified in Resend), and `APP_URL` (the origin users open). Run `npm run db:init` and restart the server. The Resend test sender is blocked for account emails. Keep `REQUIRE_EMAIL_VERIFICATION=false` during the no-domain pilot. Once a real sender is configured, signed-in pilot users can verify their address from My Profile. Password recovery requires working email delivery and a verified address.

## External service setup

Keep credentials in the local `.env` or the deployment's server-only environment. Run `npm run services:check` to check configuration without printing secrets or sending email. Restart the server after changing settings.

| Service | What to configure | Verification |
|---|---|---|
| Gemini | Create an API key in [Google AI Studio](https://aistudio.google.com/apikey). Set `GEMINI_API_KEY` and the ID of a model with content generation in `GEMINI_MODEL`. | The app can show an AI answer for verified users. Ask about DAAD and check the cited provider source. |
| Google sign-in (optional) | Email and password is the release sign-in method. To enable the optional integration later, register `http://localhost:5173/api/account` for local tests and set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REDIRECT_URI`. | Use a permitted test Google account. Existing users sign in normally first, then link Google from My profile. |
| Google Safe Browsing | Enable the API in a Google Cloud project and set an API-restricted `GOOGLE_SAFE_BROWSING_API_KEY`. | Opt in from Check a Link. Only the site address is submitted. Private hosts and links with query strings, fragments, credentials, or custom ports are skipped. This service is for non-commercial use. |
| Supabase Storage | Create a hosted Supabase project and a **private** bucket. Set `SUPABASE_URL`, server-only `SUPABASE_SECRET_KEY`, and `SUPABASE_STORAGE_BUCKET`. | Run the setup check, then use My documents in a verified account. |

### Private document vault

Run `npm run db:init` before starting the updated server. My documents accepts readable PDF, JPG, and PNG files up to 3 MB. PDFs can contain up to three pages. Screening runs on the app server using PDF.js and local Tesseract English and Kannada models. It checks readable document text and rejects detected banking indicators or unreadable documents. It does not retain OCR text or send documents to an AI provider. Do not upload banking documents.

Supabase stores files and Neon stores account-scoped metadata. Delete documents from the vault before deleting the account so linked files are removed from storage. Cloud deployment and runtime packaging require a separate smoke test.
| Resend | Reuse local sender settings for account-owner testing. Use a verified sending domain for other recipients. | Verification and recovery were tested with the owner inbox. Rotate the key previously shared in chat. |

Remaining service setup includes approved MSG91 DLT credentials for optional SMS, Neo4j connection details for GraphRAG, and Android release signing. Firebase web push and the Android local-reminder plugin are configured. Optional VirusTotal and cloud speech are only needed if those providers are selected. The existing phishing dataset is documented below. Recommendation and retrieval evaluation still need verified records and labeled judgments.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
npm test
npm run test:e2e
npm run build
```

Open http://127.0.0.1:5173/#login. The Vite build writes the website to `dist`. Express serves the API alongside the frontend in development.

Running `npm run dev` again prints the existing local address if the app is already running. If another service uses port 5173, choose a free port with `PORT`. For example, in PowerShell run `$env:PORT='5174'; npm run dev`.

One sign-in can manage several people. Use **Add a profile** and choose the active person under **Using profile**. Each profile has its own eligibility details, saved opportunities, application history and in-app reminders. The private document vault and sign-in settings belong to the account. Before deploying this version to an existing database, run `npm run db:profiles` with that database configured. Fresh databases receive the schema through `npm run db:init`.

Playwright uses the installed stable Google Chrome channel and runs the account/profile journey in desktop Chrome and Pixel 7 mobile emulation. It creates isolated synthetic accounts, tests required-field and DOB validation, dynamic occupation sections, visible voice access, profile completion guidance and photo cropping, then removes each account from Neon.

Run `node --env-file=.env scripts/check-profile-validation-live.mjs` with the local server running to verify draft saving plus backend rejection of today's DOB, missing fields and age-inconsistent occupations. Run `node --env-file=.env scripts/check-personalized-eligibility-live.mjs` to create isolated student and farmer profiles and verify different database-backed results. Run `node --env-file=.env scripts/check-optional-verification-live.mjs` to test registration, profile setup, eligibility, library access, sign-out and second sign-in. All scripts clean up their synthetic accounts. The current automated suite contains 40 passing tests.

## Android development

The Capacitor Android project uses application ID `org.checkmyeligibility.app`, Java 21, Android API 36 and the local-notifications plugin. The pilot debug app loads `https://checkmyeligibility-six.vercel.app` over HTTPS so the same secure cookies and REST APIs work on web and Android. My Library asks for notification permission on Android and schedules English or Kannada notifications at 9:00 AM for automatic five-day and two-day dates plus personal reminder dates. Each synchronization cancels the previous local schedule before applying current Neon dates, so removed opportunities and changed deadlines do not leave stale local notifications. The native-only test button schedules a bilingual notification five seconds later for physical-device acceptance testing.

Run `npm run android:debug` after native configuration changes. The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. Because this pilot shell loads the deployed application, ordinary web releases appear without repackaging; native plugin or configuration changes still require a new APK. A debug APK is for device testing only; Play Store distribution should replace the remote pilot shell with a release-reviewed mobile architecture and still requires a protected signing key, a signed AAB, store assets, and a physical-device acceptance test. Do not commit `android/local.properties`, signing keys, or `google-services.json`.

## Scam screening

The scam checker works independently of the database and does not store submissions.

Submit JSON with `kind` set to `url` or `message` and the text in `value`. The API checks URL structure, selected official hostnames and suspicious wording. The server does not visit destinations or store submissions. The English assessment is returned with warnings, checks and precautions. The surrounding dashboard supports English and Kannada, and the message detector has limited Kannada rules.

The URL checker also runs a logistic-regression classifier trained on lexical URL features. It uses the warning threshold as a secondary signal and does not expose the output as a calibrated probability. Certificate inspection, redirects and reputation are not checked. The API uses an in-memory development rate limiter. Set up shared rate limiting before a public rollout.

The classifier uses the [PhiUSIIL Phishing URL Dataset](https://archive.ics.uci.edu/dataset/967/phiusil%2Bphishing%2Burl%2Bdataset) by Arvind Prasad and Shalini Chandra, licensed under CC BY 4.0. It extracts features from the URL string without visiting the submitted site. The split holds out registrable domains and uses no provided dataset-wide features. Run `node ml/train.mjs path/to/PhiUSIIL_Phishing_URL_Dataset.csv` to reproduce the model and metrics.

On 44,662 held-out samples, phishing precision was 100%, recall was 62.1%, and F1 was 0.767. The confusion matrix contained 11,170 true positives, 26,687 true negatives, 0 false positives, and 6,805 false negatives. These measurements describe the benchmark, not live performance or scholarship-specific accuracy.

## Library, guidance and catalog administration

- Users can update application status, review recent changes, keep private notes, record submission dates, mark known documents ready, and set reminder dates. They can download calendar events, receive in-app reminders, enable Firebase web push, and enable local Android deadline notifications. SMS remains optional and disabled pending valid DLT registration.
- The guide links to official references with verification dates. Browser voice recognition and read-aloud require language support on the device. Verified users can create, rename, and delete conversations. Gemini uses matched reference notes and up to three recent turns. The existing OpenAI settings remain a fallback if Gemini is unconfigured.
- Set `ADMIN_ACCOUNT_ID` to the UUID of an existing administrator account. Its profile shows the catalog administration page. Only that account can change publication status, deadlines, and verification dates.

## Release dependencies

- Verified opportunity records need official rule citations, verification dates and a review process before publishing an eligibility assessment.
- Screenshot text extraction needs an OCR integration. Expand the guide's verified reference notes for additional opportunities. Live URL inspection requires an isolated service with validated DNS and redirects.
- Accounts and cross-device features use Neon sessions and ownership checks. Document storage uses private Supabase storage with server-side validation. Email and Firebase web push passed pilot delivery tests; Android local notifications compile but still need a physical-device delivery test. SMS remains optional pending DLT registration.
- A Vercel release needs a linked project and a production smoke test of the frontend and API. The Capacitor Android debug build works; a public Android release still needs a reachable HTTPS production API, signing credentials, a signed AAB and Play Store preparation.

GraphRAG, graph neural networks, autoencoders, advanced OCR, autofill, application and essay assistance, scholarship planning and conflict detection, eligibility gap analysis, document expiry automation, and expanded language and geographic coverage are future enhancements.

## Neon Postgres

Open the existing CheckMyEligibility project in the [Neon console](https://console.neon.tech/app/org-shiny-sea-92381125/projects) and select **Connect**. Copy the connection string into a local `.env` file as `DATABASE_URL`, using `.env.example` as a template. Keep the secret out of source control and frontend environment variables.

```sh
npm run db:check
npm run db:init
```

The initialization command creates the opportunity, account, session and saved opportunity tables. It adds the starter catalog entries if they are missing. The `GET /api/opportunities` endpoint returns published records with verification dates and official source links. The `/api/account` endpoint handles account and library operations. Only publish records after checking their sources.

`npm run db:init` creates and updates the profile location master table. The bundled [Local Government Directory](https://lgdirectory.gov.in/) snapshot covers 36 states and union territories, 790 districts, and 7,112 subdistricts. Run `npm run db:locations` to import the bundled snapshot into an existing database. To refresh the snapshot, run `node scripts/refresh-location-snapshot.mjs <DDMonYYYY>` with a collection date from the LGD archive and a version of `tar` that supports 7z archives, then rerun the import. City, town and village names and unlisted institutions can be entered manually. Run `node --env-file=.env scripts/check-profile-live.mjs` while the local server is running to test isolated profile persistence and the private profile-photo upload, download and deletion lifecycle. The synthetic account is deleted in `finally`.

Run `node scripts/import-catalogue.mjs` to validate and regenerate reviewed CSV datasets, and add `--import` with the local `.env` loaded to upsert records whose verification date is current or newer. Run `node scripts/import-discovery-candidates.mjs` to validate the specification-derived discovery queue. Its `--import` mode stores candidates as unpublished records; it never exposes them to students or assigns a false verification date.

Set `DATABASE_URL` in the server environment when deploying. The account and library APIs require read and write access to their tables. Schema initialization requires a role with schema permissions. See the [Neon connection guide](https://neon.com/docs/connect/connect-from-any-app).

If the local network cannot resolve the Neon SQL endpoint, set `NEON_DNS_SERVERS=1.1.1.1,8.8.8.8` in your local `.env`. This changes DNS resolution for Neon requests made by the app. TLS still verifies the Neon hostname.

### Official source monitoring

Run `npm run db:init` before running `node --env-file-if-exists=.env scripts/check-opportunity-sources.mjs`. The runner skips sources until the registry records approved HEAD monitoring, an exact HTTPS URL and a permission reference. It records validator changes for admin review and preserves published records. Use a single scheduler instance. The registry includes the GOV.UK Content API endpoint for the British High Commission Chevening India 2027?28 announcement. The Windows task named Check My Eligibility - Official Source Checks runs daily at 9:00 AM on the project computer when the configured user is signed in.

### SMS and push delivery tests

Add provider values from .env.example to the ignored local .env file. For SMS, use a MSG91 template linked to an approved DLT template and an opted-in test mobile in +91 format. Match the template variable names exactly in MSG91_TEST_VARIABLES. For Firebase, set GOOGLE_APPLICATION_CREDENTIALS to an absolute path to a private service account file outside the repository, and use an FCM token from a device registered to the same project.

Run `node --env-file=.env scripts/check-reminder-delivery.mjs sms --check` and `node --env-file=.env scripts/check-reminder-delivery.mjs push --validate`. For a single real test message use `--send` with the intended channel. Confirm delivery on the device. Provider acceptance alone does not establish receipt. The smoke tests do not automatically send the in-app reminder schedule.

### Scheduled reminder pilot

Windows tasks Check My Eligibility - Reminder sms and Check My Eligibility - Reminder push run at 10:00 AM India time when the configured Windows user is signed in. The worker sends only reminders due that day and requires a verified pilot account, explicit consent via REMINDER_PILOT_CONSENT=yes, and channel credentials. Remove the consent value to disable sending. Test destinations must belong to the consenting pilot. Provider acceptance is logged separately from receipt. Uncertain attempts are retained for review and never automatically resent. Keep all real values out of Git.

SMS is optional and disabled by default while DLT registration is pending. Resend email and Firebase push share the Neon due-date schedule for the consenting pilot account. Set REMINDER_PILOT_LANGUAGE to en or kn. Windows schedules email and push at 10:00 AM while the configured user is signed in. Resend delivery requires an authorized sender and recipient. Android local notification scheduling is integrated for English and Kannada and resynchronizes from current reminder dates whenever My Library loads.

The Firebase Chrome pilot completed on 29 November 2026. A verified account granted notification permission, registered its FCM token in Neon, and received a live Windows notification. Keep the service-account file outside the repository. SMS remains disabled until valid DLT registration is available.

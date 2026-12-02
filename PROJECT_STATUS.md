# Check My Eligibility project status

Status as of 2 December 2026. This release index groups the requirements into 42 features. A feature can have verified subflows and still be In progress.

| # | Initial-release feature | Status | Evidence or remaining work |
|---|---|---|---|
| 1 | Responsive Ionic design system and bottom navigation | Implemented | Desktop and mobile navigation now use exactly Home, Explore, My Activity and My Profile. Mobile keeps the four destinations in a fixed bottom bar. Browser and physical-device visual checks remain. |
| 2 | Branding, splash screen, favicon, Android icon and licensed visuals | In progress | Session splash and existing brand mark. Icons, imagery and attribution remain. |
| 3 | Signup, login, consent, password hashing and remembered sessions | Tested | Live Neon smoke tests passed registration, profile setup, sign-out, second sign-in, library access and account deletion. A missing `FROM app_accounts` login-query defect was fixed on 2 December 2026. |
| 4 | Email verification and recovery | In progress | Verification is optional during the no-domain pilot, without falsely marking addresses verified. Resend verification/recovery previously passed for the owner inbox; delivery and password recovery for regular users need a verified sending domain. Set `REQUIRE_EMAIL_VERIFICATION=true` only after that domain is ready. |
| 5 | Google Sign-In | Implemented | Optional web integration kept disabled by default. The project uses email and password sign-in for this release. Live Google OAuth is outside the current release scope. |
| 6 | Language, category and profile onboarding | In progress | Auth-first routing, English/Kannada profile labels, preferred language, and multi-category selection are implemented. Voice-guided onboarding remains. |
| 7 | Dynamic profiles and completion | In progress | Professional view/edit states, category-aware completion, private profile photos, personal/location/education/eligibility/preferences, and dynamic student, farmer, worker, disability and enterprise sections persist. Nationwide district/subdistrict imports and verified institution autocomplete remain. |
| 8 | Personalized dashboard and real activity summaries | In progress | Home now has one primary Find Benefits for Me journey plus direct scholarship, scheme, link-checking and help actions. Greeting, completion and saved/submitted/upcoming counts use account data. Add a compact recent-deadline view after visual user testing. |
| 9 | Verified national scholarship catalogue | In progress | The 2 December 2026 review added the current NSP batch, including AICTE Pragati, Saksham and Swanath variants, PM YASASVI, NSPG, NMMSS, disability and worker-ward scholarships. Expand detailed eligibility rules and provider coverage. |
| 10 | Verified international scholarship catalogue | In progress | DAAD EPOS and Erasmus Mundus Joint Masters have bilingual pre-checks. Chevening India is listed with its closed cycle. Erasmus deadlines and funding are programme-specific. Expand coverage. |
| 11 | Karnataka scheme catalogue | In progress | Yuva Nidhi, PM-KISAN and Niramaya are published. Fifty-four named scheme candidates are queued but hidden until their official source and current availability are reviewed. |
| 12 | Opportunity details, search, sorting and filters | In progress | Title/provider search, international and type filters, and sort controls exist. Extended detail fields remain. |
| 13 | Versioned deterministic eligibility engine | In progress | The profile-backed engine evaluates encoded PM-USP, PM-KISAN, Niramaya, Yuva Nidhi, DAAD EPOS and Erasmus conditions across scholarships and schemes. Category-only relevance is never presented as eligibility. More official rule versions remain. |
| 14 | Eligibility gap explanations and next steps | In progress | Personalized results separate meets, may qualify, more information needed and future opportunities; they explain matched/missing conditions, availability and next actions. Expand programme-specific document lists. |
| 15 | Persistent personal library, collections and notes | In progress | Save, remove and search work. Collections, notes and saved assessments remain. |
| 16 | Supabase document vault and private file operations | In progress | Local live tests passed for PDF/JPG/PNG and access isolation. Protected Vercel preview passed PNG OCR, upload, download and deletion with a synthetic account. Mobile camera input reuses the screened upload flow. Physical-device capture, replacement and hosted PDF/JPG testing remain. |
| 17 | Opportunity checklists | In progress | PM-USP checklist persists ready flags. Add wider coverage and the four requested statuses. |
| 18 | Application tracker and status history | Tested | Live Neon test confirmed status changes, duplicate suppression, notes, submission dates and isolation between two synthetic accounts. |
| 19 | Reviewed non-banking autofill and copyable details | Not started | Requires confirmed profile fields and review UI. |
| 20 | Scholarship comparison and conflict detection | In progress | Catalogue and library compare provider, deadline, checklist and verification date for up to three entries. Funding, coverage, renewal and conflict rules remain. |
| 21 | Deadline calendar | In progress | Catalogue and library month views with clickable dates and opportunities, saved reminders and ICS export. Opening dates and provider-delivered reminders remain. |
| 22 | SMS reminders, consent, phone verification and delivery | Blocked | One-account worker and Windows schedule are in place. Approved DLT template, MSG91 credentials, recipient enrollment and live receipt remain. |
| 23 | Web and Android push notifications | In progress | Firebase service credentials, Chrome opt-in, Neon device enrollment and a live Windows notification passed on 29 November 2026. Capacitor local notifications compile into the Android APK with bilingual scheduling. Native FCM enrollment and a physical-device receipt test remain. |
| 24 | Notification centre, alerts and expiry reminders | In progress | My Library reads automatic two- and five-day dates and custom dates from Neon. Android synchronization cancels its previous schedule and applies current dates in English or Kannada. Physical-device delivery and expiry alerts remain. |
| 25 | Check a Link URL and message detector | Tested | `api/scam.mjs`. Parser, rule and request-handling tests exist. History, localization and reporting remain. |
| 26 | Phishing ML and evaluation | In progress | Domain-held-out logistic baseline and reproducible metrics. Requested XGBoost/Random Forest and SHAP remain. |
| 27 | Reputation checks and private-URL safeguards | Tested | Live Safe Browsing v4 lookup passed for a public example host. An app API test confirmed that a link carrying a token was skipped. Threat-match handling was tested with a mocked response. |
| 28 | Gemini multilingual assistant and conversation history | In progress | Live Gemini answered an English DAAD question with an official reference. Neon persistence and isolation passed with mocked responses. Live Kannada Gemini answer included a dated official Erasmus source. Device voice checks remain. |
| 29 | English and Kannada voice and language switching | In progress | A compact Help & voice control expands to Read for Me, Voice Assistant and cross-route Show Me What to Do guidance. Supported route/result actions include confirmation where needed. Kannada device speech recognition, complete command coverage and mid-conversation switching remain unverified. |
| 30 | Document retrieval, multilingual embeddings and pgvector RAG | Not started | Requires ingestion, citations, index and retrieval evaluation. |
| 31 | Confirmed agent workflows | Not started | Add authorized tools and explicit user approval before writes. |
| 32 | Application copilot and future planner | Not started | Draft review, storage and verified planning content remain. |
| 33 | Hybrid recommendations and semantic search | In progress | Profile-category matches and text search exist. Embeddings and ranking evaluation remain. |
| 34 | OCR, PDF extraction and document intelligence | In progress | Local English and Kannada OCR resources, PDF text and raster screening, and category checks are implemented. Synthetic banking text was rejected. Screening is heuristic. Field review and structured extraction remain. |
| 35 | Knowledge Graph and GraphRAG | Blocked | Requires a graph backend and verified relationship ingestion. |
| 36 | Scholarship Radar and verification queue | In progress | Explore shows the latest verified records and deadline changes. A scheduler-ready HEAD runner records source checks and flags validator changes for admin review. GOV.UK Chevening India announcement baseline verified in Neon. Windows Task Scheduler runs daily at 9:00 AM while the user is signed in. The five original sources remain manual-review. Cloud scheduling and broader coverage remain. |
| 37 | Administrator catalogue and verification workflows | In progress | Restricted deadline and publication editing exists. Neon records real deadline changes, including date removal, and Explore shows the latest ten changes. Admin actor audit, moderation and analytics remain. |
| 38 | Offline data and cross-platform synchronization | In progress | Neon backs web sessions. Offline cache, safe logout cleanup and Android sync remain. |
| 39 | Account settings, personal export and privacy controls | In progress | Profile preferences now affect language, theme, text size and reduced motion. Sign-out, deletion, private profile-photo controls and profile/library JSON download exist. Conversation/vault export and the full support centre remain. |
| 40 | Security, privacy and integration acceptance | In progress | Hashed credentials, sessions, token expiry, input checks and ownership predicates. End-to-end audit remains. |
| 41 | Vercel release, repository and deployment guides | In progress | Public production deployment `checkmyeligibility-six.vercel.app` passed frontend and Safe Browsing checks. The live Neon catalogue now has 25 published records; production redeployment and broader acceptance testing remain for this dataset expansion. |
| 42 | Capacitor Android, signed APK/AAB and Play Store materials | In progress | Capacitor 8, Java 21, API 36 and local notifications compile successfully. The 4.35 MB pilot debug APK uses the public HTTPS deployment. Physical-device testing, release architecture review, signing, signed AAB and Play Store materials remain. |

## Verified dataset expansion

The live catalogue contains 25 published records: 22 scholarships and 3 schemes. The specification-derived discovery queue contains another 107 unpublished records (53 scholarships and 54 schemes). Those candidates are deliberately hidden from students until an administrator verifies the official provider, Karnataka applicability, current cycle, dates and requirements.

Run `node scripts/import-catalogue.mjs` to validate the reviewed JSON and produce CSV exports. Run `node --env-file=.env scripts/import-catalogue.mjs --import` to upsert reviewed records when their verification date is current or newer. Use `scripts/import-discovery-candidates.mjs` for the unpublished review queue.

## Profile redesign and master data

The profile redesign preserves existing `app_accounts.details` JSON and adds `profile_updated_at`; no account, library, application or document relationship was replaced. Neon now contains `profile_master_locations` with 36 state/Union Territory rows and 31 Karnataka district rows. The source is the Ministry of Panchayati Raj Local Government Directory catalogue on data.gov.in, reviewed on 2 December 2026. The UI supports separate view/edit modes, multi-category profiles, dependent Karnataka districts, education-to-degree and degree-to-specialization suggestions, manual institution fallback, category-specific sections, preferences and category-aware completion.

Four profile unit tests pass, and `scripts/check-profile-live.mjs` passed an isolated registration, verification, structured profile save, reload and cleanup against the live local API and Neon database. Total automated tests: 30.

Current limitations are explicit: nationwide district and subdistrict data has not been imported; institution autocomplete is not yet backed by the AISHE directory; manual institutions remain unverified; mobile verification, voice-assisted entry beyond the supported eligibility Yes/No flow, and administrator master-data editing remain pending. Private profile photograph upload, replacement, download and deletion are implemented and covered by an isolated live lifecycle check.

## Simplified personalized eligibility

The authenticated Find Benefits flow now offers three choices: everything, scholarships, or government benefits. It reuses saved profile fields, asks rule-specific Yes/No follow-ups one at a time, and groups results by screened requirements, possible qualification, missing rule information and future opportunities. Eligibility and application availability are displayed separately. Save, reminder navigation, official details, application guidance and read-aloud actions reuse the existing library and speech features.

Three new deterministic tests confirm that student and farmer profiles receive different results, category relevance is not misrepresented as eligibility, and a user can meet screened requirements while applications are closed. All 34 automated tests and the production build pass. `scripts/check-personalized-eligibility-live.mjs` passed against the real local API, Neon profile data and published catalogue: a synthetic student matched PM-USP as open, while a synthetic farmer matched PM-KISAN and did not receive PM-USP. Synthetic accounts were removed in `finally`.

The interface now exposes one task per route and keeps advanced features behind Explore, My Activity, My Documents and Get Help. A live Windows click-through could not be executed in this session because the required visual-control runtime was unavailable. Full physical mobile, screen-reader, Kannada speech-recognition and low-literacy participant testing remain required; they are not reported as passed.

## Information architecture and usability restructuring

A safety branch, `backup/pre-ia-restructure-20261202`, preserves the pre-restructure commit. Existing account, profile, library, application, document, eligibility, notification and administration data models were not replaced or migrated.

The authenticated primary navigation now contains only Home, Explore, My Activity and My Profile. Explore is a simple doorway to Scholarships and Government Schemes; search, type filtering, sorting, comparison and verified-source information stay inside those discovery journeys. My Activity groups saved opportunities, tracked applications, private documents, reminders/deadline calendar and future-opportunity discovery. Saved and tracked records are filtered into separate views. Every secondary screen receives a Back and Help route, while the current primary destination is announced with `aria-current`.

Home presents Find Benefits for Me as its single primary action and explains it in one sentence. The profile-backed eligibility journey reuses saved answers and asks only missing rule-specific questions. The assistance area now shows one Help & voice entry point; Read for Me, Voice Assistant, slow speech and step-by-step guidance are progressively disclosed. Guidance persists between routes, highlights the required control, speaks the instruction, waits for the actual click and supports previous, repeat, skip and stop. Supported voice commands route to scholarships, schemes, profile, documents, link checking and eligibility; save/reminder/application-help result actions require confirmation.

Four new information-architecture regression tests cover nested activity routes, Explore/My Activity grouping, collapsed assistance and separation of saved opportunities from applications. Three access-policy tests cover optional and mandatory verification routing without changing `email_verified_at`. Total automated tests: 37; all pass. The Vite production build passes. `scripts/check-personalized-eligibility-live.mjs` again passed against the local Express API and Neon, and the unauthenticated eligibility endpoint returned 401 as expected.

`scripts/check-optional-verification-live.mjs` passed an isolated no-domain pilot journey against Express and Neon: registration left the email genuinely unverified, profile setup, personalized eligibility and saving worked, and sign-out followed by a second password sign-in succeeded. The script deleted its synthetic account afterward. Optional verification does not provide proof that users own the entered address; it is a temporary pilot compromise. Email password recovery remains unavailable to those addresses until Resend has a verified sending domain.

Remaining limitations are explicit. The authenticated journeys still require manual visual acceptance because the Windows visual-control runtime was unavailable in this session. Physical Android, small-screen keyboard, screen-reader, Kannada speech-recognition, elderly/low-literacy participant and full voice-only journey testing remain. Browser speech availability depends on the device. Only published opportunities with encoded verified rules receive deterministic eligibility decisions; the rest remain informational or request more data. RAG, GraphRAG, a knowledge graph, advanced semantic ranking, application copilot, conflict rules and the full future planner were not previously functional and remain tracked as unfinished rather than being represented as preserved working features.

## Future enhancements

1. Graph neural networks using GraphSAGE or graph attention for recommendations.
2. Autoencoder-based document anomaly detection.
3. Isolation Forest for security anomaly monitoring.

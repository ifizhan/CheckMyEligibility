# Check My Eligibility project status

Status as of 28 November 2026. This release index groups the requirements into 42 features. A feature can have verified subflows and still be In progress.

| # | Initial-release feature | Status | Evidence or remaining work |
|---|---|---|---|
| 1 | Responsive Ionic design system and bottom navigation | Implemented | `src/style.css`, `src/main.js`. Browser and device visual checks remain. |
| 2 | Branding, splash screen, favicon, Android icon and licensed visuals | In progress | Session splash and existing brand mark. Icons, imagery and attribution remain. |
| 3 | Signup, login, consent, password hashing and remembered sessions | Tested | Live Neon smoke test passed for required consent, registration, login and persistent-cookie selection. |
| 4 | Email verification and recovery | In progress | Both flows previously tested with the Resend owner inbox. Delivery for regular users needs a verified sending domain. |
| 5 | Google Sign-In | Implemented | Optional web integration kept disabled by default. The project uses email and password sign-in for this release. Live Google OAuth is outside the current release scope. |
| 6 | Language, category and profile onboarding | In progress | Auth-first routing and category selection. Guided steps and persisted language remain. |
| 7 | Dynamic profiles and completion | In progress | Category-specific education or occupation fields and profile completion are implemented. More eligibility inputs remain. |
| 8 | Personalized dashboard and real activity summaries | In progress | Greeting, completion and saved/submitted/upcoming counts use account data. Add recent opportunity and personalized views. |
| 9 | Verified national scholarship catalogue | In progress | One published scholarship. Add verified records and opportunity details. |
| 10 | Verified international scholarship catalogue | In progress | DAAD EPOS is included with official course deadlines and a bilingual pre-check. Expand coverage. |
| 11 | Karnataka scheme catalogue | In progress | Yuva Nidhi is listed. Expand verified coverage and current cohorts. |
| 12 | Opportunity details, search, sorting and filters | In progress | Title/provider search, international and type filters, and sort controls exist. Extended detail fields remain. |
| 13 | Versioned deterministic eligibility engine | In progress | A shared evaluator powers CSSS and the versioned DAAD EPOS pre-check. Add more rule versions, profile inputs and cross-catalog checks. |
| 14 | Eligibility gap explanations and next steps | In progress | Existing pre-checks explain missing and unmet criteria. Expand evidence and next steps. |
| 15 | Persistent personal library, collections and notes | In progress | Save, remove and search work. Collections, notes and saved assessments remain. |
| 16 | Supabase document vault and private file operations | In progress | Live Neon and Supabase tests passed for synthetic PDF/JPG/PNG upload, preview, download, metadata edits, deletion and access isolation. Camera capture, replacement and cloud runtime validation remain. |
| 17 | Opportunity checklists | In progress | PM-USP checklist persists ready flags. Add wider coverage and the four requested statuses. |
| 18 | Application tracker and status history | Tested | Live Neon test confirmed status changes, duplicate suppression, notes, submission dates and isolation between two synthetic accounts. |
| 19 | Reviewed non-banking autofill and copyable details | Not started | Requires confirmed profile fields and review UI. |
| 20 | Scholarship comparison and conflict detection | Not started | Requires comparable verified fields and restrictions. |
| 21 | Deadline calendar | In progress | Chronological library view and ICS export. Interactive navigation and broader calendar events remain. |
| 22 | SMS reminders, consent, phone verification and delivery | Blocked | Requires approved MSG91 templates, DLT setup, credentials and a durable worker. |
| 23 | Web and Android push notifications | Blocked | Requires Firebase configuration, device permissions and real delivery tests. |
| 24 | Notification centre, alerts and expiry reminders | Not started | Add durable schedules and delivery ledger. SMS and push depend on configured providers. |
| 25 | Check a Link URL and message detector | Tested | `api/scam.mjs`. Parser, rule and request-handling tests exist. History, localization and reporting remain. |
| 26 | Phishing ML and evaluation | In progress | Domain-held-out logistic baseline and reproducible metrics. Requested XGBoost/Random Forest and SHAP remain. |
| 27 | Reputation checks and private-URL safeguards | Tested | Live Safe Browsing v4 lookup passed for a public example host. An app API test confirmed that a link carrying a token was skipped. Threat-match handling was tested with a mocked response. |
| 28 | Gemini multilingual assistant and conversation history | In progress | Live Gemini answered an English DAAD question with an official reference. Neon persistence and isolation passed with mocked responses. Live Kannada and voice checks remain. |
| 29 | English and Kannada voice and language switching | In progress | Browser speech hooks exist. Kannada device support and mid-conversation switching remain unverified. |
| 30 | Document retrieval, multilingual embeddings and pgvector RAG | Not started | Requires ingestion, citations, index and retrieval evaluation. |
| 31 | Confirmed agent workflows | Not started | Add authorized tools and explicit user approval before writes. |
| 32 | Application copilot and future planner | Not started | Draft review, storage and verified planning content remain. |
| 33 | Hybrid recommendations and semantic search | In progress | Profile-category matches and text search exist. Embeddings and ranking evaluation remain. |
| 34 | OCR, PDF extraction and document intelligence | In progress | Local English and Kannada OCR resources, PDF text and raster screening, and category checks are implemented. Synthetic banking text was rejected. Screening is heuristic. Field review and structured extraction remain. |
| 35 | Knowledge Graph and GraphRAG | Blocked | Requires a graph backend and verified relationship ingestion. |
| 36 | Scholarship Radar and verification queue | Not started | Need permitted source monitoring and admin review. |
| 37 | Administrator catalogue and verification workflows | In progress | Restricted update screen exists. Add record editing, audit history, moderation and analytics. |
| 38 | Offline data and cross-platform synchronization | In progress | Neon backs web sessions. Offline cache, safe logout cleanup and Android sync remain. |
| 39 | Account settings, personal export and privacy controls | In progress | Profile, sign-out and deletion exist. Export, preferences and support remain. |
| 40 | Security, privacy and integration acceptance | In progress | Hashed credentials, sessions, token expiry, input checks and ownership predicates. End-to-end audit remains. |
| 41 | Vercel release, repository and deployment guides | In progress | Repository, Vercel config and setup docs exist. Public release requires approval and a linked Vercel project. |
| 42 | Capacitor Android, signed APK/AAB and Play Store materials | Blocked | Requires Android tooling, signing, a reachable HTTPS backend and release approval. |

## Future enhancements

1. Graph neural networks using GraphSAGE or graph attention for recommendations.
2. Autoencoder-based document anomaly detection.
3. Isolation Forest for security anomaly monitoring.

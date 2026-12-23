# TrustLens project progress

## Review II handoff

[Demo sequence and evidence limits](README.md#start-here-for-review-ii) updated after the Samsung retest. Desktop extension and offline OCR browser checks completed. Independent review found no merge blockers. Human study, native-language review and institutional submission checks remain pending.

## 23 December 2026 • Shopping price verification

Samsung SM-M356B running TrustLens extension 1.3.1 in Edge Canary showed Preselected option on the hosted basket and Auto-debit / recurring charges on the trial after reload. Both exposed View details. This check covered warning presence only.

APK built with the change in 89ca241 recovered the JustFab decimal. All five selected screenshots gave expected warnings. See [phone evidence](research/README.md#shopping-decimal-retest). Unit tests 243 passed. Frozen policy P 1.00, R 0.63, F1 0.77. No release change.

## Current release • 22 December 2026

[Version 1.3, downloads and verified limits](guides/README.md#chapter-releases) · [Public page checks](guides/README.md#chapter-public-pages). Production and the original binaries shipped from 82c41b9. The documentation refresh adds release and Android guides to the community ZIP. See the v1.3.0 release notes for the refreshed archive revision. The self-guided study awaits human validation. Earlier test counts are historical.

## Initial engineering checks
Baseline Node 24.17.0, 28 passed, 0 failed. Final fixture P 7/8 R 7/19. Tasks 1–9 in order.
1. Scan state and completed averages. Red 2, green 30.
2. Matched words and caution. Red 1, green 31.
3. Language limits and facilitator route. Red 1, green 32.
4. One-shot guard, risk recheck and focus. Red 2, green 34. Asked for correction contact and response time.
5. Reporting disabled, dated moderation. Red 3, green 37. Acknowledgement target 3 working days, resolution 14 calendar days with delay notice. Set CORRECTION_CONTACT when verified project inbox supplied.
6. Sampling limits, fictional demos, SDG framing. Red 2, green 39.
7. Red 6 detector cases plus correction SLA, green 46. Regression 12/19, 0 false alarms. Template and counts in guides/POLICY-REGRESSION.md. Project inbox pending.
8. CHROME=C:/Program Files/Google/Chrome/Application/chrome.exe node tests/e2e.js. Headless requires sandbox approval. 1 red unit and 5 red browser checks fixed. 47 green and E2E OK. Manual testing still required per guides/MANUAL-CHECKS.md.
Final rerun 47 passed, 0 failed. Chrome E2E OK. Regression P 12/12 R 12/19 F1 0.77. Six scenarios and both practice policy outcomes checked. No independent validation, speech, physical phone, native language or actual zoom checks. Keep reporting disabled.

## Review II · self-guided route
Review I 36/40 reported by student. See research/REVIEW-II.md and research/PROTOCOL.md. Added free practice, trilingual cards, comparison and print export. Constructed checkout audit improved from 7/8 to 8/8 after tuning. 0/16 controls flagged. 61 passing tests. No human labels, measured learning, publication or Turnitin result.
Offline HTML verified with networking disabled in Chrome. 62 passed, 0 failed. tests/web-e2e.js and tests/e2e.js passed. Paper compiled and cards checked visually. Rebuild with node tools/offline.js after web or benchmark changes.

Project materials consolidated in documents/. Start with README.md in this folder. Original college diary preserved in Downloads.

Money and Spot tricks added in web/simulators.js, also bundled offline. Five new simulator tests failed before implementation and passed afterwards. See guides/SIMULATORS.md. Hindi and Kannada new wording is unreviewed.
Verification: 68/68 tests and both Chrome suites passed. Community edition includes the offline file, cards and self-guided instructions only.

Accessible edition · TrustLens web app and standalone HTML now include local pinned English OCR, optional local speech, senior/contrast/text controls, TF-IDF logistic and SVM suggestions, per-topic printable learning plan. Hosted PWA cached offline. Both standalone and PWA passed clear, blank and noise OCR tests, Chrome reported no installability errors. See guides/ACCESSIBLE-EDITION.md and research/ML-NOTES.md. Human voice, phone installation, language and independent evaluation remain pending.

## 17 Dec review
1. Cache hash generated for npm and Vercel builds. Cleanup already existed. Red 1, green 77/77. Regression P 1 R .63 F1 .77. No deployment.
2. Localized popup and bilingual complaint drafts. Hindi and Kannada pending native review. 78 passed, 0 failed. Regression P 1.00 R 0.63.
3. Settings show local voices and installation guidance. Simulated voice refresh passed. 79 passed, 0 failed, P 1.00 R 0.63. Device verification pending.
4. Worker decoding and progress added. Recognition already ran in a worker. Guard for unsupported scripts and unclear text is heuristic. 81 passed, 0 failed. P 1.00 R 0.63. English OCR only pending language approval. Chrome checks underway.
4 update. English-only per decision. Localized failures and English-only scope notice. Clear, blank, noise, Hindi, Kannada and mixed lines exercised in Chrome standalone and cached. Heuristics may miss mixed text within a line.
5. npm bulk advisory lookup returned {} for pdfjs-dist 5.4.624 before install. Bundled parser and worker 1,502,747 bytes plus license. Chrome fee table passed, scanned, mixed pages, 11 pages, oversize and corrupt rejected. 82 tests passed, 0 failed. P 1.00 R 0.63. PDF support requires chrome.offscreen.hasDocument, older browsers fail closed.
6. Four public dev probes with dates and null annotations. Both continuation misses and one false alarm fixed. 83 passed, 0 failed. Frozen set unchanged P 1.00 R 0.63. See research/POLICY-REGRESSION.md.
7. Neon PostgreSQL deferred by request. Local file SQLite persists on durable disk, hosted API defaults to temporary storage. Reporting defaults off. No credentials used or added. No code changes.
8. Checked ignored ZIPs and repository references. All contain older offline builds. Two contain the college diary. See guides/RELEASES.md. No upload, deletion or Git history changes.
9. Added five intended SDG contributions and optional anonymous skills and access measures in guides/SDG.md with links from the document index and Review II. 84 passed, 0 failed. P 1.00 R 0.63 F1 0.77. No pilot outcomes.
Final local checks on Node 24.17.0. Chrome extension and web E2E passed. Chrome cache upgrade replaced stale app.js, access.js and i18n.js offline and preserved an unrelated cache. OCR exercised 12 cases across file and cached app. Chrome cleanup printed already-exited process warnings. No deployment. Native review and physical device checks remain.
Targeted scanning 1. Automatic local gate, per-site modes, manual scan, warning card, dismissal and action guard. Permissions unchanged. 87 tests passed, 0 failed. Frozen P 1.00 R 0.63 F1 0.77. Nine fictional gate cases had 0/4 misses and 0/5 unwanted scans. Chrome E2E passed automatic loan, checkout, delayed and SPA cards, focus, silence and guard. Check crowded layouts, zoom and actual screen reader manually.
Targeted scanning 2. Six localized popup states, priority warnings, collapsible details, focus and motion support, matched timer text and named controls. 90 tests passed, 0 failed. Frozen precision 1.00 recall 0.63 F1 0.77. Chrome extension, web, cache upgrade and offline OCR suites exited 0. Manual checks in guides/MANUAL-CHECKS.md include true zoom, speech, sticky controls, language and site settings persistence. Card hides if there is no free 48px band. Native review pending. Local changes only.

## Days 1–2 · Mobile audit of c62fcfc
Branch audit/mobile-baseline. Added AGENTS.md, DECISIONS.md and [baseline evidence and observation sheet](research/README.md#chapter-mobile-baseline). No product changes. All README links resolved. npm test 90 passed, 0 failed. Frozen micro P 1.00 R 0.63 F1 0.77. Web, extension, cache and OCR Chrome suites exited 0. A Chrome cleanup warning was observed.
Open issues include reassuring scores, cross-site policy URLs, missed categories, crowded results, no Android share target and stale guard documentation. Next step is human-led consent and five fictional mobile observations. Physical phone timing, native review, independent model review and merge approval remain pending. Nothing deployed.

Mobile redesign. User deferred observations. Installed app opens the checker. Full evidence remains expandable. No risk grade on pasted results. Tests 91 passed, frozen P 1.00 R 0.63. Device timing and native review pending.

Policy privacy. Origin, query, credentials and redirects checked before or during fetch. Setup guide corrected. 93 tests passed including two new network boundary tests. Web, cache and OCR suites passed on mobile results.

Detection. Two sourced recurring-payment development misses fixed with three negative controls. 95 tests passed. Frozen P 1.00 R 0.63 unchanged. No independent accuracy gain claimed. Needs human labels from new providers.

Optional Android share-only app, hosted PWA retains paste and upload. SDK build and v2/v3 verification passed, no permissions declared. Test APK 5202447 bytes local only. Java signing tool emitted native access warnings. 97 tests passed. Frozen P 1.00 R 0.63 F1 0.77. Chrome web, cache, OCR, extension and offline input bridge passed. Manual Android, timing, translation review, independent labels and code review pending. User testing deferred. No production deployment.

Days 12–13. Mobile changes merged to main 4357689 and verified live. Popup and checker share an English input heuristic. Clear stale paste results on edits. Short meaningful warnings supported. 98 passed, P 1.00 R 0.63. Language heuristic can misclassify text. Device and native review pending.

Days 14–18 preparation. Evaluator now includes dated development files and recurring billing probes with null annotations, and groups known publisher subdomains. Two overlap tests failed before the fix. 100 passed, P 1.00 R 0.63 F1 0.77. Independent human annotations required before measuring unseen performance. Instructions in research/PROTOCOL.md.

Chrome verification. Web test intermittently missed the settings button after print mode. After waiting for stable position and asserting expansion, three consecutive runs passed. Extension, cache upgrade, offline share bridge and OCR suites passed. Android physical checks and native review pending. Next-day commits are separate from main.

Accessibility. Skip link preserves route and draft. Escape returns from reading settings. Text errors focus the labelled field and clear on edit. 101 tests passed, Chrome keyboard flow passed. Frozen P 1.00 R 0.63. TalkBack and real zoom deferred.

Mobile performance. One cold local Chrome run at 320 CSS pixels before and after: decoded initial script bytes 9761968 to 297614, DOMContentLoaded 267 to 178 ms. Background precache still includes the OCR bundle. No phone speed claim. 101 tests passed, P 1.00 R 0.63. Startup and offline OCR suites passed.

Offline reliability. API outage blocked installation before the fix. Static lessons and clean-shell routing now support offline home query and index launches without caching query URLs. 101 tests passed. All seven Chrome suites passed. P 1.00 R 0.63 F1 0.77. Repeat startup run 297615 decoded script bytes and 2773 ms shows high timing variability. No phone speed claim. See guides/MANUAL-CHECKS.md for pending human verification. No merge or deployment.

Detection. Two public Shopify billing excerpts and negation checks failed before implementation and now pass. Added publisher exclusion. 103 tests passed. Regression P 1.00 R 0.63 unchanged. No new human labels or accuracy claim.

Multilingual guidance. Added 15 category-specific actions in Hindi and Kannada across web, extension and popup, plus offline status translations. 104 tests passed, P 1.00 R 0.63. Offline DOM check confirmed both languages for recurring payments and installation. Pending native review. English detection and OCR unchanged.

Server. Public aggregates limited to current reviews. Validated thresholds, strict Bearer format and bounded rate buckets. Three failing checks fixed. 108 passed, 0 failed. P 1.00 R 0.63 F1 0.77. Web, extension, cache, share and offline OCR Chrome checks passed. Reporting disabled. Shared rate limiting, independent labels, native review and device tests pending. Production and local APK and ZIPs correspond to main 9c9bf53. Follow-up commits await review.

Production and three local ZIPs plus the test-signed share APK now match main e383013. Branch feature/indic-ocr prepares an optional local language picker and editable review. Two initially failing tests fixed. 110 tests passed, 0 failed. Regression P 1.00 R 0.63 F1 0.77. Chrome web, startup, share, offline OCR, extension and cache passed with English data only. Hindi and Kannada tested with simulated recognition only. Model approval, real model checks, native review and Android device testing pending. Detection remains English only.

Approved Hindi and Kannada data 1.0.0 embedded locally (+4,405,354 bytes). Fixed failed model presence, Kannada scaling and wrapped-word tests. Offline Chrome screenshots of two fictional checkouts reproduced the monthly payment sentences including 249 in standalone HTML and cached PWA. 110 passed, 0 failed. P 1.00 R 0.63 F1 0.77. Chrome OCR, startup, share, cache, web and extension suites passed. Warning detection remains English only.

Setup and accessible edition guides updated. A separate Kannada sample misread the first letter. These examples do not establish OCR accuracy. Native review and physical Android tests pending. Production and packaged releases remain at e383013.

OCR release. Merged feature/indic-ocr through 74d7e3e for Vercel and local packaging. Separate review complete. 110 tests passed, 0 failed. Regression P 1.00 R 0.63 F1 0.77. Offline Chrome checked both languages in standalone and cached modes. Check amounts against the image, especially digits on a separate line that OCR can omit. Native review and physical Android checks remain pending.

## Phase 1 • Local reliability branch

See [audit and roadmap](research/README.md#chapter-phase-1). Baseline 110 passing. New failures reproduced for amount retention, confirmation, busy state and missing amount guidance. Final 113 passed, 0 failed. Regression unchanged P 1.00 R 0.63 F1 0.77. Chrome OCR, share, disconnected, startup, cache, web and extension checks passed during this phase. Offline HTML and cached PWA checked at 320, 360, 390 and 768 CSS pixels. 249.50 preserved. All three models failed to transcribe the separate rupee amount 1,249.50 and warned. Physical Android, fluent review, human accessibility and learning checks pending. No merge or deployment. Phase 2 requires approval.

Phase 1 approved for branch push only. Automatic Vercel deployment disabled for both phase branches. Phase 2 branches from Phase 1. No merge requested.

Phase 2 scoring. Twelve fictional English items, two orders, one benign case per round. Timings exclude practice. Initial missing module reproduced. 115 tests passed, 0 failed. Frozen P 1.00 R 0.63 F1 0.77. No participant results or equivalence claims.

Phase 2 workflow. Preserved the quick quiz and added the learning check. Missing entry and confusing practice exit reproduced and fixed. 116 tests passed. Frozen micro P 1.00 R 0.63 F1 0.77. Both assessment orders passed offline keyboard checks at four widths. No assessment requests observed. Existing web test intermittently timed out returning from print. No user testing or deployment.

Phase 2 handoff. See [learning protocol](research/README.md#chapter-phase-2). Restored screen scroll and checked visible navigation after print. Two consecutive web runs passed. Eight Chrome suites passed during Phase 2 including OCR, share bridge, startup, offline, cache, extension, web and literacy. Physical phones, native review, human comprehension and set comparability pending. Awaiting Phase 3 approval.

Phase 3 starts from Phase 2 at 29dbe7a. Baseline 115 passing and one guide link failure fixed on this branch. Deployment exclusion verified. 116 passed. Regression P 1.00 R 0.63 F1 0.77.

Two red development probes fixed using existing YouTube and Netflix excerpts only. Negative controls and mixed provider change remain covered. 117 tests passed. Frozen P 1.00 R 0.63 F1 0.77 unchanged. No independent accuracy claim.

Phase 3 annotation infrastructure. Red missing module followed by 120 passing tests. Five Chrome suites passed for the rule change. Regression P 1.00 R 0.63 F1 0.77. Structural test markers only. Independent source collection and review pending.

Phase 3 local CLI and disagreement review. Missing comparison, workflow and reconciliation tests reproduced then fixed. Empty 80-row template rejected at preparation as expected. 123 tests passed, 0 failed. Frozen category P 1.00 R 0.6316 F1 0.7742. Binary rules 12 of 18 with zero benign alerts, combined 17 of 18 with four benign alerts. No independent study run.

See [Phase 3 handoff](research/README.md#chapter-phase-3). Final checks 123 passed, 0 failed. No independent labels or measured generalisation. Custodian and two readers needed for 80–100 unseen examples. No merge or deployment. Awaiting Phase 4 approval.

Phase 4 branches from 0a519e4. Automatic deployments excluded after a failed configuration check. Baseline 123 passing. Frozen English P 1.00 R 0.63 F1 0.77. Local, opt-in regional checks and an accessibility audit planned.

Phase 4 experimental rules. Tests failed before module creation. 126 passed, 0 failed. Frozen English P 1.00 R 0.63 F1 0.77. Authored development probes only. No independent language validation.

Phase 4 web and standalone checker. New tests for pasted text and OCR confirmation went from red to green. 128 tests passed, 0 failed. English regression unchanged. Experimental three-topic checks and translations await native review. Chrome web, offline, startup and cache passed.

Phase 4 accessibility. Fixed field contrast, mobile senior text size, visible label mismatch, header order and untranslated landmark names after failing checks. 129 passing. Chrome inclusion check passed across three languages and four widths with sampled contrast and 200% root text. No manual conformance claim.

Fixed a failing grouped-amount check in both scripts. Raw evidence unchanged. 130 tests passed, 0 failed. Frozen P 1.00 R 0.63 F1 0.77. Rechecked Chrome inclusion and cache upgrade.

Phase 4 handoff. See [inclusion audit](research/README.md#chapter-phase-4). Nine Chrome suites passed during this phase. Verified Hindi deduction versus ambiguous Kannada price in offline file and cached app. Earlier rupee OCR omission still present with a warning. Human screen-reader and physical Android checks plus native review pending. No merge or deployment. Await Phase 5 approval.

Phase 5 from 795588c. Deployment guard checked after initial failure. Baseline Node 24.17.0 passed 130 tests. Frozen English P 1.00 R 0.63 F1 0.77. No participant evaluation recorded.

Phase 5 evidence integrity. Reproduced outdated engine hash and regenerated web and standalone regression summaries. Guard checks method counts, hashes and CSV consistency. Frozen fixture untouched. 131 passing, 0 failures. P 1.00 R 0.63 F1 0.77.

Phase 5 Evidence page. Two red tests fixed. Participant results explicitly pending. Learning and inclusion survive missing benchmark data. Verified 133 tests passing and unchanged English regression. Chrome web, cache and disconnected tests passed. Hindi and Kannada drafts pending native review.

Added manual checks for seven missed categories and distinct meter names. Fixed partial data display when ML comparison is unavailable. New red tests passed. 134 tests passed, 0 failed. English regression unchanged. Chrome evidence suite passed in three languages at four widths on standalone and cached offline apps.

Phase 5 browser follow-up. Share test intermittently missed the warning while scrolling. Wait for the input and use a stable button locator. Three consecutive reruns passed. OCR offline suite passed, including withheld unreliable amounts. 134 tests passed, 0 failed. Frozen P 1.00 R 0.63 F1 0.77.

Phase 5 handoff. See [Evidence demonstration](research/README.md#chapter-phase-5). Ten Chrome suites passed during Phase 5. Awaiting participant evaluation, independent data, fluent review and physical device checks. No merge or deployment. Await Phase 6 approval.

Phase 6 begins at 5072f9a. Branch deployment excluded. Baseline 134 tests passed, 0 failed. Category micro P 1.00 R 0.63 F1 0.77.

Phase 6 README. Captured three real screens offline in Chrome. New evidence-link test failed before documentation and passed afterward. Suite 135 passed, 0 failed. Category micro P 1.00 R 0.63 F1 0.77.

Phase 6 research draft. New title and evidence check failed on the old paper. Recompiled and visually inspected five pages. Reproduced both tables locally. Suite 136 passed, 0 failed. Category micro P 1.00 R 0.63 F1 0.77. Review II covers engineering, validation, implementation, ethics, presentation, documentation and societal aims. Confirm authors and contributions, guide approval, similarity, language, device and independent human checks. Await approval before Phase 7.

Phase 7 branched from 25c125e. Verified missing deployment exclusion before adding it. The branch guard passed before push. No recruitment or collection.

Phase 7 participant and consent materials plus protocol in documents/research/study. Missing-handout test failed first, then passed against app controls. Closed-box return is proposed only. Guide approval, accessible formats, contacts and disposal schedule pending.

Phase 7 kit at [study guide](research/study/README.md#chapter-readme). Empty-template check failed first and now passes. Suite 138 passed, 0 failed. Category micro P 1.00 R 0.63 F1 0.77. No participant data or simulations. Formula instructions have not been exercised in a spreadsheet. Verify institutional requirements, contact details, return accessibility and disposal before invitations. No merge or deployment.

Seven-phase audit based on 4af7582. Deployment exclusion failed before configuration and passed before push.

Audit Phase 1. Reproduced misleading clean heading after skipped OCR lines. Two focused tests pass after correction and offline regeneration. Hindi and Kannada wording pending native review.

Audit Phase 4. A zero interest rate masked a payable fee. New fictional probes failed first and all five regional tests now pass. These are development checks pending native review.

Audit Phases 2 and 4. Reproduced incorrect voice selection on English questions with Kannada navigation. Now uses the activity language and spaces choices. Four simulated local voice tests passed. Real device listening pending.

Audit Phase 3. Reproduced development publisher overlap under renamed child host. Added boundary-aware matching. All 28 research and evidence tests passed. Regenerated method fingerprints, timing and offline assets. All six comparison results unchanged. Manual ownership checks still needed.

Audit Phase 5. Reproduced a missing-category crash and guarded partial comparisons. All five evidence tests passed after the fix. Updated offline and cached copies.

Audit Phase 6. Fixed superseded paper paths, section references and review workflow. Three academic checks passed after a failing documentation test. Both LaTeX tables and the full frozen comparison match a local rerun.

Audit Phase 7. Worksheet formerly relied on a manually entered status. Added an explicit valid-pair formula and guarded summaries. Three structural checks passed. Spreadsheet execution and guide approval pending. No participant records created.

[Seven-phase audit](research/README.md#chapter-seven-phase-audit) on audit/seven-phases. 145 tests passed with zero failures and skips, ten Chrome suites passed, 17 documentation and research tests passed after adding the report. Frozen category micro P 1.00 R 0.63 F1 0.77. Separate model review and human approval remain pending before merge. No deployment.

Release merge through audit 2000c5e. User approved merge and production redeployment. Separate model review found no blockers. Pre-merge rerun passed 145 tests, 0 failed. Frozen category micro P 1.00 R 0.63 F1 0.77. ZIPs and test APK are local only. Human validation, native review and physical Android checks remain pending.

Added the [printable study kit](Study-Kit/README.md) for release d64a85a. Verified all four print subsets against the fieldbook and checked that the workbook input areas are empty. Keep completed copies outside Git and cloud sync. Guide approval and data collection remain pending.

Primary check handles verified Hindi and Kannada OCR and pasted text. Retry failed reads by switching language. Web tests passed. Android integration tests pending.

Language switching preserves the current draft, reviewed state and warnings in memory. 150 tests passed. Regression set precision 1.00 and recall 0.63 on 30 examples.

Chrome passed toolbar startup sizing, narrow language tabs and non-overlapping warning placement. Actual toolbar and device checks remain manual.

Android 1.1 test APK rebuilt locally. Verified v2 and v3 signatures, no declared permissions, both embedded assets match. All 150 unit tests and 10 Chrome suites passed. Android sharing simulated in Chrome with mocked speech. Device launch, screenshots, file picker, voice installation, actual speech and TalkBack remain pending. Other apps control their own capture policies.

Release through b2c7450 approved for main and production. Separate review found no blockers. Release rerun passed 150 tests. APK 1.1 rebuilt and signature verified. Keep the three ZIPs and APK local. Test one language at a time. Physical Android validation remains open.

Phone reproduced a missed monthly warning followed by a Hindi thank you and misleading OCR retry text. Added regression checks. 153 tests passed. No participant data collected.

One fictional Kannada image failed at native size. One alternate scale recovered it offline. The engine can substitute Kannada zero inside the word for month. Keep the quote unchanged and still require a debit cue. 155 tests passed. No native review claimed.

Physical Android API 37 smoke checks with fictional examples. Version 1.1 reproduced status bar overlap. Version 1.2 confirmed inset WebView bounds, mixed English warning, recovered Kannada OCR and recurring warning after confirmation, blank rejection, local Hindi and Kannada voice discovery and start/stop audio events. No human speech quality or TalkBack assessment. Release remains local. 155 tests and 10 Chrome suites passed. Regression micro precision 1.00 and recall 0.63 on 30 examples.

Release v1.2.0 through a40eee2 approved for main, Vercel and public GitHub Release downloads. Separate review found no blockers. Rerun passed 155 tests. Rebuilt APK code, manifest, resources and assets match the phone-tested build. Test signatures differ. Keep the installed 1.2 if already present. The website uses local browser voices only.

## Android Chromium experiment

Phases 1–2 on feature/android-chromium-extension from released 9b2c281. Baseline Node 24.17.0 passed 155 tests and ten desktop Chrome suites. Frozen policy micro P 1.00 R 0.63 F1 0.77. Microsoft documents Android extension APIs but Canary CRX loading needs a device check. No ADB device attached. Approved reduced Android manifest. Two failing package tests now pass. Separate allowlisted trees, automatic deployment excluded. Do not install this intermediate build until advisory-only behavior is verified.

Android detection and privacy. Four red probes now pass alongside two packaging tests. Android skips the transaction guard, badges, linked policies and page session storage. It reads marked checkout lines, excludes editable text from evidence, detects explicit paid basket additions and separates zero fees from unrelated totals. Manual scans respect Never and storage failures. Real browser checks pending.

Mobile warnings. The original 320px run showed overlap and a 37px dismiss target. Revised placement passed 320, 360, 390, 412 and 768 CSS pixels in desktop Chrome touch emulation with a sticky checkout. Seven focused tests passed, including Hindi and Kannada draft checks. Dismissal, one payment-handler call per test tap, offline updates, navigation, site modes and manual recheck passed. No Edge Android result.

Android CRX3 packaging and documentation. Added `tools/pack-android.js` (RSA-2048 key stored outside Git at `%LOCALAPPDATA%\.trustlens-signing\canary.pem`), `tests/crx.test.js`, expanded 15-state offline E2E matrix in `tests/android-extension-e2e.js` (`missed: 0, alarms: 0, visible: 10`), and [the Android extension guide](guides/README.md#chapter-android-extension) covering compatibility, Edge Canary sideloading, uninstallation, physical device checklist, future browser targets, and limitations. Verified `node --test tests/*.test.js` (163 passed, 0 failed), frozen `eval` (`P=1.00, R=0.63, F1=0.77`), `tests/e2e.js` (`E2E OK`), `tests/android-extension-e2e.js` (`Unpacked Chrome checks passed`), and CRX3 generation (`65,898` bytes). Physical Edge Canary Android installation and testing remain pending (no ADB device attached).

## Experimental GitHub package check

Verified the released APK and three ZIPs against the v1.2.0 GitHub asset hashes. No changes to the stable release or the separate OCR branch. Removed 118 redundant test trees, an older CRX with the same unpacked files and Finder metadata. Retained one current source directory for each extension target. The Android CRX contains 13 files matching its unpacked tree. SHA-256 is 683b7b0930c61b91e8d855b1b8ba885211070d6cd7fbb6d3c4caf36e667d2a5c.

Recheck passed 163 Node tests and the five-width desktop Chrome extension suite. Ten scripted risk cases showed their expected categories and five benign cases stayed quiet. Frozen policy micro P 1.00, R 0.63, F1 0.77. See the updated [guide and emulated screenshot](guides/README.md#chapter-android-extension). User approved a standalone CRX prerelease. Device installation, mobile performance, TalkBack and native review remain pending.

## Integration of supplied Claude sources

Start at e97cacb. Verified main 9b2c281 and OCR ce8701f. Missing deployment exclusion reproduced and fixed before first push. No release or deployment.

OCR research branch from 9b2c281. Offline Chrome tests reproduced withheld rupee amounts in three languages. Freeze two 12-image synthetic splits with DOM transcription checks and PNG or JPEG hashes before tuning. No human labels or device data. Score editable output before corrections, with rejected pages counted as empty.

## Adaptive screenshot research on research/adaptive-ocr

8bf119b froze the images. 8c3631a added structured OCR and mixed recognition. de24bf6 records development comparisons. 512cc4b locked the reader. 6817505 archives frozen results. b7ddf99 adds region review, uncertainty, cancellation and regenerated offline assets. See the [evaluation](research/README.md#chapter-ocr-evaluation) and [paper](research/TrustLens.pdf).

Real offline Chrome models on 12 held-out fictional screenshots reduced character error from 19.1% to 4.0% and word error from 21.5% to 7.2%. Two mixed cases accounted for most of the change. Exact amounts stayed at 6/10. Six additional development stress cases regressed from 19.6% to 21.7% character error. Wrong amounts can survive. Always verify the source before confirming.

165 Node tests passed, zero failed. Policy evaluation on 30 examples gave micro precision 1.00, recall 0.63 and F1 0.77. Nine Chrome suites passed initially. Inclusion flagged the threshold checkbox size, then passed after enlarging it. Verified the generated HTML against the offline builder. No new dependency, upload of user images, deployment or merge. Before release, arrange independent review, verify the references with native readers and measure on low-memory Android. Keep the frozen set for regression only.

Reapplied ce8701f on integration. Five adaptive checks failed before import. All nine reader and metric checks passed after import.

Supplied policy candidate isolated in tests/candidates. Run node tests/eval.js fixtures/labelled-final.json --claude. Reproduced 19/19 on previously inspected labels. Original engine remains the default to preserve the paper and existing tests. No unseen accuracy claim. Imported plain-language probes passed against the candidate.

Web and Android reader integration. Added document and topic review, cookie sample, on-device speech controls, native word events, print, selected-text sharing, launcher icons and Back. Retained the existing local prompt bridge, screenshot support, adaptive OCR and warning scope. Restored the English-only scope after a failing access test. Built a separate local test APK, verified v2/v3 signatures and no declared permissions. No device was attached.

Inclusion rerun. A mobile-width overflow in the voice selector reproduced at 320–390 px. Allowed wrapping and bounded the picker. The original inclusion suite now reports no issues across its languages and modes including enlarged text.

Extension integration. Added local card and popup narration, source/topic filtering, grouped findings, scoped cookie excerpts and public shop description extraction. Two privacy regressions reproduced and fixed. Hidden decline wording stays in visual evidence, and mobile details omit the linked-fetch action. All 205 Node tests passed. Locked policy micro P 1.00 R 0.63 F1 0.77. No frozen fixture edits.

Phase 1 handoff. See [integration guide](guides/README.md#chapter-phase-1-integration) for decisions, test commands and limitations. All eleven Chrome suites passed across the initial run and focused reruns. Verified final standalone build and cache digest. Local test APK matched HTML and receiver sources, v2/v3 verified. No ADB device. No release, deployment or merge.

Phase 2 on feature/phase-2-regional from fb00ae9. Excluded deployment after confirming the missing guard. Preserve the two English engines, adapt the local regional checker, and evaluate without tuning on final.

Phase 2 regional integration. Two live and two paste probes failed before wiring. Shared local Hindi, Kannada and Hinglish checks for fees, recurring deductions and cancellation, plus regional checkout and insurance cues. Targeted reruns passed. No new permissions. Native review pending.

Independent scorer compared both fixed English engines on 159 previously available rows. Both matched all 83 labels on the three development sets. Final default 12/19 and Claude 19/19. At 40-column hard breaks these fell to 5/19 and 6/19. No new human labels. Keep the default unchanged.

Phase 2 restored the Hindi experimental label and isolated English checker. 210 tests passed, 0 failed. Frozen policy P 1.00, R 0.63, F1 0.77.

Phase 2 [regional report](research/README.md#chapter-phase-2-regional). All 11 Chrome suites passed. Offline HTML and cache digest verified. Native review and independent human labels pending.

Phase 2 documentation review. [SDG scope](guides/README.md#chapter-sdg) and [threat model](guides/README.md#chapter-threat-model) distinguish source checks from proposed manual checks. No runtime changes.

Phase 3 Android browser extension. Exposed one-tap reading on the card and grouped voice controls on both surfaces. Chrome emulation with mocked local speech verified matching guidance in three languages without the fee quote. 210 Node tests passed, 0 failed. Frozen P 1.00 R 0.63 F1 0.77. Physical audio pending.

Phase 3 verification. All 11 Chrome suites passed including offline OCR. See [Android reader checks](guides/README.md#chapter-android-extension) for outstanding physical Edge, zoom and TalkBack testing.

Phase 4 Android linked terms. Added explicit same-origin checks for up to two standard links. No new permissions. Chrome touch emulation verified no automatic requests, no cookies or referrer, a blocked redirect and partial results. Fixed an isolated desktop discovery regression. 213 Node tests passed, 0 failed. Frozen P 1.00 R 0.63 F1 0.77.

Phase 4 verification. All 11 Chrome suites passed, including offline OCR and a desktop rerun after the discovery fix. [Android guide](guides/README.md#chapter-android-extension) includes physical Edge checks still pending. Hindi and Kannada copy awaits native review.

Phase 5. Chrome CRX3 packing now verifies the pinned publisher, extension ID and RSA signature. Verified the prior local file and a new 78,951-byte build. SHA-256 matched on Windows and USB-connected Android. 215 Node tests passed, 0 failed. Frozen P 1.00 R 0.63 F1 0.77.

Phase 5 [physical Edge results](guides/README.md#chapter-android-extension). All 11 Chrome suites passed. Samsung Android 17 Edge Canary 162 verified warning placement, single practice tap, dismissal, new risk, clean state, popup, linked cancellation and 2x page scale. No local English voice exposed. TalkBack, physical regional checks, persistence and performance remain pending. No merge or deployment.

Claude 1.3 integration. Adapted bounded Android photo import and header-based web checks. Kept Phase 5 runtime, permissions, adaptive OCR and speech. Two focused tests failed before implementation and now pass. Local APK compiled, signature checked and embedded assets matched the rebuilt sources. Physical photo import untested.

Claude 1.3 verification. 217 Node tests passed, 0 failed. All 11 Chrome suites passed, including real local OCR in standalone and cached pages. Frozen policy P 1.00 R 0.63 F1 0.77. Offline page and service-worker digest verified. Both 1.3 APKs passed signature verification but use different certificates. Keep the integrated APK local. See SETUP.md for untested Android photo cases. New Hindi and Kannada error messages await native review. No accuracy improvement measured.

Samsung 1.3 test found an incorrect web-only photo limit in the Android checker. Updated formats and limit on native bridge injection and language changes. Focused test reproduced the mismatch and passed after correction.

Android system capture worked on the test phone. Added a separate user-triggered Save screenshot action for the visible TrustLens window with a local PNG destination chooser. No additional permissions. Focused Android tests passed.

Android 1.3 phone follow-up. Rebuilt, installed and verified the signed test APK. The visible-screen export produced a readable 1080 × 2198 PNG in Downloads. On one supplied bill the phone retained the total, three item amounts and both date ranges. After confirmation it displayed the monthly review cue and incomplete status. The cue does not infer future billing. No bill data or images committed. Both bundled assets matched the isolated build. 220 Node tests and 11 Chrome suites passed. Frozen P 1.00 R 0.63 F1 0.77. Hindi and Kannada copy awaits review.

### Android 1.3 regional OCR follow-up

On the Samsung SM-M356B, Android 17, the installed APK matched SHA-256 6f329e4b77394e7f38d76dd0b02b7de3cdce502c8fa29f6fd7f0f8fd94870fef. Three fictional 1080 by 370 PNGs were shared separately. The Hindi and Kannada images each contained two identical lines with 249. Both matched before and after the update.

On the mixed image, English mode initially returned just the English line. Selecting Mixed retried the same image and recovered all three lines in order, including both 249 amounts. Uncertainty remained visible and confirmation was unchecked. Manual corrections disable automatic retries. In offline desktop Chrome, native scale fixed two Kannada spelling errors on this development example. See tests/trilingual-e2e.js and tests/fixtures/ocr/phone-trilingual.png. These examples do not establish accuracy on unseen images or native language review.

221 Node tests and 12 Chrome suites passed. Frozen English policy P 1.00 R 0.63 F1 0.77. This branch starts at b198c79 and excludes separate redesign work. No deployment or merge.

Release 1.3 integrates the mobile redesign, regional OCR retry and screenshot export, warning speech, linked terms and CRX checks. Review corrected the extension version and Stop button contrast. 221 Node tests and 12 Chrome suites passed. Frozen policy precision 1.00, recall 0.63, F1 0.77. Local APK and CRX signatures verified. The combined redesign has not been retested on physical Android. Native review and independent human validation remain pending.

2026-12-22 — [Ten public terms pages](guides/README.md#chapter-public-pages) completed on desktop Chrome using the Android build. Five required manual scans at the observation point. Selected sample only.

2026-12-22 — Blue palette and directional slides. Fixed 320px overflow and motion replay after preference changes. Web, motion and cache reruns passed. Samsung SM-M356B first blue APK transcribed the Hindi, Kannada and three-script fixtures with both 249 values preserved. Synthetic checks only.

Samsung follow-up — final local test APK SHA-256 222148ba4627acdb2aa1a681546896ea4d90836a478baaeb5e0dfe8c609dad26 installed. Home → Money → Spot tricks → Practise → Home displayed expected headings. OCR fixtures ran before the final layout fix. 221 unit tests passed, frozen P 1.00 R 0.63 F1 0.77. Across runs 13 browser suites passed including the corrected web and motion reruns. Edge 162 showed the fictional ₹49 selection above Pay with runtime 1.0.0. Exclude this observation from 1.3.0 evidence.

Samsung SM-M356B · Edge Canary 162.0.4477.0 — replaced the older extension via Edge developer options. Verified running manifest 1.3.0 on a fresh fictional mobile checkout at 384 CSS px. The ₹49 preselection card included Read aloud and ended at y=510.08, above Pay at y=609.19. Mobile is advisory only. Audio output, TalkBack and zoom remain unverified.

## Review II audit and OCR follow-up • fix/compact-ocr-review

[Rehearsal and pending evidence](guides/README.md#chapter-review-ii-walkthrough). Archive integrity passed on the released 253/89/29 file ZIPs. Those packages predate this branch. Both new controlled UI tests failed before their fixes. 223 unit tests passed. Frozen policy P 1.00 / R 0.63 / F1 0.77. Separate offline Chrome model checks used two distinct multilingual fixtures and a private illustrated document. Long OCR reviews are collapsed, with priority given to disputed numbers and prices. Show region now places the image beside the line. Crop and read again replaces the draft and requires fresh verification. Hindi and Kannada UI copy awaits native review. Local test APK signature and embedded crop control checked. Physical phone retest pending. No study outcomes.

## Self-guided release refresh

The updated Review II walkthrough, local crop control and compact OCR review are included in this release refresh. The individual study protocol supersedes the retired group activity. Retained historical software results, the blank study kit and college diary. No participant outcomes. Release tags remain historical anchors. Use the named downloads and compare their SHA-256 checksums.

## Public receipt image development check

[Six images and reproduction steps](research/README.md#chapter-public-receipts). English receipt retry and local lighting correction. Baseline 20/42 distinct decimal values, updated 21/42 including one timeout or 24/42 with that image retried alone. Synthetic controls first failed and now pass. 228 unit tests passed, offline trilingual fixture passed, frozen policy precision 1.00 recall 0.63 F1 0.77. No production deployment or device claim.

## Automatic paper detection and optional perspective correction

Branch fix/document-perspective includes fix/public-image-ocr. Offline worker detects up to two sheets. Users choose a corrected read and can restore the original draft. [Photo results and reproduction](research/README.md#chapter-public-receipts). SG-01 improved from one to three distinct values, SG-20 fell from two to one. All 231 tests passed after the cancellation fix. Frozen policy P 1.00 R 0.63 F1 0.77. Offline three-script OCR and cache upgrade passed. Pending physical Android tests and native review. No deployment.

## Samsung installation and draft comparison

SM-M356B installed test APK SHA-256 c0e4e077b8445a0d809320f89cca203a0cae56d52c3802c14839a1d6cc6e8a64 matches the local signed build. Its embedded HTML matches the offline reader byte for byte. Phone UI checks blocked by locked screen. Comparison view and automatic fallback after an unreadable sheet preserve the original draft and require fresh confirmation. Offline Chrome public probe SG-01 1 to 3, SG-20 2 to 1 distinct matches, failed left sheet counted as zero. Alternate crop trials did not improve both sheets. 231 unit tests passed. Frozen policy P 1.00 R 0.63 F1 0.77. Browser share bridge, mixed-language OCR and cache checks passed.

## Samsung receipt follow-up

Unlocked SM-M356B. On SG-20 the right sheet produced readable text without any decimal amounts. Reproduced with a regression test. Keep the original draft when a retry drops all decimal amounts, require fresh confirmation and scroll to the warning. This does not detect a single missing price among others. On the build before the scroll change, SG-01 recovered 2.95 and 10.00 after straightening, still missing four reference amounts. See research/PUBLIC-RECEIPTS.md.

Final local APK SHA-256 7d505463b5a0414d8409fe75851ff7e4248dfb0d9ee248aa3e951e49dbc304a0 matched the installed package. SG-20 full reading contained 26.27 and 90.90. 231 tests passed, offline Chrome share, mixed-script fixture and cache checks passed. Frozen policy precision 1.00, recall 0.63, F1 0.77.
Final phone retest of SG-20 confirmed both warnings in view (y 1115 to 1315). Right retry lost all decimals and left was unreadable. Both retained 707 characters including both totals with both checkboxes unchecked.

## Receipt amounts on Android (6791987 and ba93122)

A controlled test caught one lost repeated price on retry. The reader now warns on changed or missing decimal tokens. Hindi and Kannada wording pending native review. A separate controlled test covers agreeing prices on weak lines and conflicting readings. Samsung installed APK SHA-256 1983fdaac48495016a4dd778d81a1bc99d5085fba9977d4f60d073af95d84d71 verified. See research/PUBLIC-RECEIPTS.md for measured outcomes. 232 tests passed, zero failed. Frozen policy P 1.00 R 0.63 F1 0.77. Chrome extension E2E, share, trilingual and cache checks passed.

## Short warnings and Analyse text

Reproduced rejection of Charged monthly. Two-word English input over the existing length floor can show a rule hit, never a clean verdict solely through this exception. Added an inline validation message, short first warning and expandable details. New translations pending native review. Samsung test APK replaced and verified by sharing Charged monthly and tapping Analyse text. The recurring warning, Read aloud and View details appeared. Desktop Chrome at 320 CSS pixels verified collapsed and expanded states and five local receipt images. Public image copies stay local in documents/Receipt-checks.html. See research/PUBLIC-RECEIPTS.md for sources and reference counts. Receipt checks measure transcription only.

233 tests passed. Web, share and cache browser checks passed. Policy P 1.00 R 0.63 F1 0.77.

## Five historical shopping examples

See research/ANDROID-SHOPPING-CHECKS.md for sources, expected warnings, device observations and missed text. Build 50999dc on Samsung SM-M356B matched 5 selected examples after verifying the draft. Excluded two stale draft attempts during rapid sharing. Inspect share handoff before claiming reliability. New Hindi and Kannada UI wording pending native review. Local documents/Dark-pattern-checks.html contains the original study images. Git tracks the linked report only.

234 tests passed, offline share, web and cache E2E passed. Frozen policy P 1.00 R 0.63 F1 0.77. The extra shopping checks are outside that benchmark.

## Android image switching and numeric OCR

Repeated SEND could be delivered to the existing activity and leave its old image displayed. Reproduced with Passport then Fashion Nova, then verified the latest draft after the same switch, reverse switch and three shares. Added generation checks and cancellation. Updated research/ANDROID-SHOPPING-CHECKS.md and the local Dark-pattern-checks.html. All five selected English warnings repeated on Samsung, with 09:43, $119.95, four separate digits 2 9 5 5 and 00:59:48 preserved. JustFab price remained absent. Do not interpret the four digits as a specific time.

Installed APK SHA-256 93790166eb1d78b9b8c4e5ea582f5d13bd38967fc9d87cd2e280f455324246bf includes the incomplete-image notice. Subsequent experimental language label was tested in Chrome only. Both visibility regressions failed before correction. 238 tests passed, 0 failed. Frozen policy P 1.00 R 0.63 F1 0.77. Standalone and cached OCR, share, cache and trilingual checks passed. Chrome reported already-exited processes during teardown. No merge or deployment.

## Compact review and practice checkout release

First OCR status shortened and image controls moved to expandable panels. Translations pending native review. Both directions now use 380 ms with reduced motion retained. The two fictional checkouts under web/practice take no payments. Use the opening demo in guides/README.md. Consolidated 33 guide, research and study chapters in three indexed books. Retained separate operational files and the local screenshot collections.

242 automated tests passed. Frozen policy P 1.00 R 0.63 F1 0.77 on 30 examples. Chrome passed desktop and emulated Android extension tests including both practice pages. All 14 browser scripts completed successfully, including real OCR, cached, offline, inclusion, motion and mobile tests. Compact APK built locally and its embedded app compared byte for byte. Physical Android validation of this compact build and human outcome research remain pending. Independent premerge review found no blocking issues.

## Compact release refresh

Installed the compact APK and verified its hash on the Samsung. Five public examples reproduced the warnings and numeric limitations in research/README.md. Edge Canary 162 showed stock add-on and renewal advisories on the two hosted examples. Removing insurance changed 578 to 499 rupees. Disabling the trial renewal kept the free week. Runtime inspection showed 1.3.0 despite the first update attempt. The signed 1.3.1 CRX has the same verified publisher, with unchanged permissions. Both extension targets passed the hosted demo checks in Chrome. 242 unit tests passed. Policy P 1.00 R 0.63 F1 0.77.

# TrustLens • Evidence roadmap and reliability audit

This historical audit describes the earlier reader. See the [paired screenshot evaluation](OCR-EVALUATION.md) for the current pipeline, price errors and remaining validation.

Can a first-time digital consumer recognise and avoid an unwanted financial commitment independently after using TrustLens?

## Starting point

Local main ada70e0. Node 24.17.0. Before changes, npm test passed 110 tests with zero failures. npm run eval on the frozen 30 passages reported micro precision 1.00, recall 0.63 and F1 0.77. These are category regression results. They cannot establish generalisation, user learning or money saved.

The extension checks relevant page controls and terms. The web checker and offline HTML share the local policy engine. The Android share receiver embeds the offline file. The screenshot reader filters words and lines before returning editable text. An amount on a separate line could disappear in all three languages, and a reminder permitted immediate analysis. This matters because a person may see a monthly charge without its cost. The server is unnecessary for this flow. Reporting stays disabled.

Existing simulators, quiz, Evidence page, evaluation scripts and annotation protocol can be reused. The quiz lacks paired independent assessments. The paper and ML supplement measure different outcomes. The root README is a short index. The Review II and accessibility guides previously said no deployment occurred. Both now distinguish the hosted release from branch testing. Older English-only OCR notes are historical. The existing hosted release and APK do not include this branch.

## Approval gates

| Phase | Evidence required before completion |
|---|---|
| 1 • Reliability | Read clear separated amounts in context, refuse isolated numbers, confirm English transcription before analysis, exercise three languages offline and four mobile widths. Record device checks separately. |
| 2 • Learning | Six scenarios per set in both orders, no early answer disclosure, explanation scoring, false alarms, timing, optional help and voluntary local export. |
| 3 • Independent evaluation | Freeze provider splits, source dates and independent adjudication for 80–100 examples. Compare six methods with binary and category results separated. Keep unused data unseen. |
| 4 • Inclusion | Test three experimental topics in each regional language with negations and harmless examples. Record fluent review and human accessibility checks separately. |
| 5 • Evidence | Extend the existing page with engineering, educational and inclusion evidence. Show “Awaiting participant evaluation.” until observations exist. |
| 6 • Academic reporting | Verify citations, screenshots, reproducible measures and limitations against the released revision. Check diary and departmental requirements with the guide. |
| 7 • Study preparation | Prepare consent, counterbalanced tasks, anonymous templates and analysis for 10–15 adults. Obtain guide approval before recruitment. |

## Phase 1 checks

Run npm test and npm run eval. Set CHROME to the local Chrome executable and run node tests/ocr-e2e.js. The test compares the standalone file and the cached PWA in offline mode. It checks layout overflow at 320, 360, 390 and 768 CSS pixels. Separate mocked recogniser tests isolate the line filter from actual model behaviour. Passing a mocked rupee symbol or local digit through the filter does not establish a model can read that glyph.

The existing confidence filter still discards uncertain lines. The new notice can only report skipped lines present in OCR output. It cannot detect completely missed lines or a confidently misread decimal. No currency correction is guessed. Hindi and Kannada prompts await native review. See the [physical phone checklist](../guides/MANUAL-CHECKS.md).

Review II evidence addresses engineering design, validation, implementation, ethics and documentation. The intended societal benefit is checking the actual amount before a decision. Participant learning, device operation and financial benefit remain unmeasured.

### Observed currency failure

A separate offline Chrome diagnostic rendered three fictional payment pages at 480 CSS pixels and 2× device scale with ₹ 1,249.50 on a separate line. Raw English recognition produced 31,249.50, Hindi produced र 4,249.50 and Kannada produced ಕ 1,049.90. All three amounts fell below the existing 75 confidence threshold and were omitted. The Kannada sentence also substituted a digit for a letter mark. These are failures to transcribe the amount even though the incomplete-read safeguard worked. The test accepts an accurate number or a flagged omission and rejects wrong digits. It does not certify currency-symbol accuracy.

### Files and checks

- web/ocr.js handles numeric lines and skipped-line notification. web/app.js and web/styles.css cover explicit comparison, error recovery and busy state. web/sw.js and the offline HTML are generated.
- tests/access.test.js exercises controlled OCR output and interaction states. tests/ocr-e2e.js runs the model, layout and offline checks.
- documents/SETUP.md, guides/ACCESSIBLE-EDITION.md and guides/MANUAL-CHECKS.md cover verification and physical tests. research/REVIEW-II.md corrects release history. This audit and documents/PROGRESS.md record the evidence.

# Research and validation

## Contents

- [TrustLens | BMSIT&M · 1BSOP308 · Review II](#chapter-review-ii)
- [TrustLens five public shopping checks](#chapter-android-shopping-checks)
- [Technical supplement · Binary passage screening](#chapter-ml-notes)
- [TrustLens mobile baseline · Days 1–2](#chapter-mobile-baseline)
- [Local screenshot recognition](#chapter-ocr-evaluation)
- [TrustLens • Evidence roadmap and reliability audit](#chapter-phase-1)
- [Regional detection and policy comparison](#chapter-phase-2-regional)
- [Phase 2 • Can I recognise an unwanted charge on my own?](#chapter-phase-2)
- [Phase 3 • Independent evaluation handoff](#chapter-phase-3)
- [Phase 4 • Inclusion and accessibility review](#chapter-phase-4)
- [Phase 5 • Evidence for Review II](#chapter-phase-5)
- [Policy regression · 17 December 2026](#chapter-policy-regression)
- [Reproduction and independent evaluation](#chapter-protocol)
- [Public receipt OCR • development check](#chapter-public-receipts)
- [TrustLens • Seven-phase audit](#chapter-seven-phase-audit)

---

<a id="chapter-review-ii"></a>

# TrustLens | BMSIT&M · 1BSOP308 · Review II

[Five intended SDG contributions and optional pilot measures](../guides/README.md#chapter-sdg)

Review I result reported by the student — 36/40. Panel feedback questioned whether TrustLens was a business project. This plan addresses the public need through a self-guided educational resource and a transparent technical evaluation. No participant outcomes are claimed.

## What to say in the first 30 seconds

“A first-time shopper can pay ₹690 for a ₹600 bag without noticing an optional cover. My project asks whether we can help someone find the extra ₹90 and learn how to check the next bill on their own. You can try the lesson without installing anything. You can also keep the four questions on paper. We evaluated which warnings the software catches and, just as importantly, which it misses.”

Use “we” only for work the team did together.

## Demonstration in four minutes

Show the larger text setting. Read a clear fictional screenshot offline, correct the text, confirm it and select Analyse text. Use a blank image to demonstrate a refused read. Distinguish the quick quiz from **Practise → Compare my skills before and after practice**. The latter uses two different six-decision sets. Show the [blank study kit](study/README.md#chapter-readme) without presenting demo choices as human results.

Open TrustLens-offline.html in Chrome for the first four steps. The file includes practice, a local checker, education and a copy of the regression dashboard. Only external references need connectivity. The browser extension is a separate demonstration.

1. Open **Spot tricks** on the offline page. Try the preselected rain cover, retry without it and show the ₹90 difference. Demonstrate the restarting timer. These are fictional interactions.
2. Open **Money** and remove the insurance. Cash received rises from ₹8,301 to ₹8,800. Explain why ₹499 is optional while ₹3,699 includes interest and fees. Set paid months to zero. Switch to Kannada or Hindi and show the printable checklist. Both translations need review.
3. In /#check paste “Your music plan is billed monthly until you cancel.” Show the words, consequence and next action. Print the summary without the input text. Then paste “At every new moon we take another fifty rupees from your saved wallet until you write to us.” Ask which checklist question still reveals the repeating charge.
4. Show /#research. Explain the 12 correct labels, seven misses and 12 benign passages. Download the CSV. State explicitly that these are regression examples and the quiz does not track people.
5. If time permits, switch to the fictional extension tab. Show the preselected ₹499 add-on, the agreement warning and the option to go back. Avoid live financial sites.

## Evidence to show by rubric

| Review II criterion | Marks | Evidence and boundary |
|---|---:|---|
| Engineering design | 10 | Paper sections 3–4, shared policy engine, DOM analyser and local web UI. Explain the weighted rule and the one-shot agreement guard. |
| Collection, analysis, validation | 10 | [Both manuscript tables](phase-3-regression.json), [private evaluation protocol](#chapter-phase-3) and labelling template. Show one false alarm from the keyword baseline. Independent validation remains pending. |
| Working outcome | 15 | Run the Chrome suites listed in tests/*e2e.js. Show self-guided access on mobile width, print preview and the extension. Test a benign choice and a miss. |
| Ethics | 5 | No participant logging, reporting disabled, browser-local scoring, text-free printout, voluntary help contact. Linked policies can generate network requests. |
| Presentation and viva | 5 | Deliver the sequence above. Be ready to explain why the benchmark cannot measure learning. |
| Documentation | 10 | LaTeX manuscript, source inventory, results and reproduction commands. Keep the departmental report, diary and signed records separately. |
| Societal value, sustainability and contribution | 5 | Demonstrate the reusable card, no account or extension requirement for practice, and a meaningful negative example. Record actual team roles, maintenance owner and review dates. |

## Evaluating public benefit

The completed output is an educational resource. Its availability and technical accessibility can be demonstrated. Improved comprehension, fewer losses or reduced inequality have not been measured. With guide approval, offer the printable cards to a campus library or digital literacy group. Record only an actual handover, date and material version. A handover shows distribution, not learning. Use the branch offline copy for this review. The hosted version can differ. Public availability does not establish outreach or learning.

## Before submission

- Confirm with the guide that the self-guided route is acceptable for the department and SEE. Ask what publication evidence is due and when.
- Complete provider-separated validation and retain the raw, blinded decisions. Add measured results and limitations to the paper before claiming generalisation.
- Name the actual authors, guide and department. Confirm authorship, credits and any required AI-use disclosures. Choose the venue and check current indexing directly before submitting. No acceptance or publication is claimed.
- Keep the weekly project diary current. Prepare the separate project report in Word or LaTeX. Your diary calls for Turnitin similarity below 15% for both paper and report. No similarity check has been run.
- Recheck the Hindi and Kannada drafts with fluent readers, speech output, actual zoom, physical phone and any correction inbox before wider use. Record only completed reviews.

| Week/date | Contributor | Actual task | File or demonstration | Outcome and limitation | Guide remarks |
|---|---|---|---|---|---|
| | | | | | |

---

<a id="chapter-android-shopping-checks"></a>

### Shopping decimal retest

23 December 2026, Samsung SM-M356B. Test APK SHA-256 `43fcb9bcab15223a59e882b51b516ad45dbe7a3199262dfe987ce075a3de9aa3`. Shared the same five English public images, confirmed each unedited draft via automation and tapped Analyse text. All expected warning categories appeared.

| Image | Observed warning | Observed OCR detail |
|---|---|---|
| JustFab | Time pressure | $29.95 and 00:59:48 |
| Fashion Nova | Stock claim | 09:43 |
| Orthofeet | Stock claim | $119.95 |
| Leesa | Time pressure | 2 9 5 5 with separate digits |
| 1-800-Flowers | Recurring charge | Annual renewal wording |

Desktop reproduction read $2995 in block mode and $29.95 in sparse mode. Two single-line crops at native and double scale confirmed the decimal. The fix checks one eligible token, requires matching digits and retains conflicting readings for review. These passes use the same model and can share errors. The transcription still contains noisy surrounding text. JustFab informed development. This selected regression sample cannot estimate general accuracy or user comprehension.

**Compact APK retest.** Samsung SM-M356B, SHA-256 `2efb45dcafa6dde39ffb03d6b37417331114c18f0b79517f7af089b8275574df`. Five English originals were shared, compared, confirmed without editing and checked using Analyse text. The five warning types and recorded numbers below reproduced on this build, including the missed JustFab price. These cases were selected during development.

# TrustLens five public shopping checks

These five historical screenshots come from a published shopping-site study. They document past interfaces. The results below describe wording in those images and make no claim about current sites or intent.

[Source study](https://webtransparency.cs.princeton.edu/dark-patterns/) · Mathur et al., Dark Patterns at Scale (CSCW 2019)

Samsung SM-M356B · English OCR · Share image to TrustLens. Compare the draft with the image, tick the review box and tap Analyse text. Count a match only when the expected warning appears. Do not enter payment information.

Samsung retest with OCR commit 8eb4fd3 and the incomplete-image notice visible. The later regional label change is outside this English retest. APK SHA-256 `93790166eb1d78b9b8c4e5ea582f5d13bd38967fc9d87cd2e280f455324246bf`. The links open original study PNGs. Save the PNG itself rather than capturing this report.

| Historical screen | Expected cue | Observed after Analyse text | Reading notes |
|---|---|---|---|
| [Fashion Nova](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/hd-1.png) | Stock claim | Stock claim — Pause and compare prices. | Read “in high demand” and 09:43. First word of the sentence was garbled. |
| [Orthofeet](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/ls-2.png) | Stock claim | Stock claim — Pause and compare prices. | Recovered $119.95 with the limited-quantity wording. The earlier draft omitted the price. |
| [Leesa](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/urgency-2.png) | Time pressure | Time pressure — Pause and compare prices. | Recovered the four boxed digits 2 9 5 5. No separator or time unit was inferred. |
| [JustFab](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/urgency-1.png) | Time pressure | Time pressure — Pause and compare prices. | Recovered 00:59:48. The $29.95 price remained absent. Desktop OCR passes disagreed about its decimal point. |
| [1-800-Flowers](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/o2.png) | Recurring charge | Recurring charge — check when payments stop. | Read “automatically renewed annually”. This is a billing alert, not a cancellation warning. |

## What changed

Earlier version 50999dc missed the Orthofeet price and both countdowns. It also kept the Passport draft after a second share of the Fashion Nova image. In the retest, Android received the second image about 0.4 seconds after the first and displayed the Fashion Nova draft. The switch fix also passed reverse-order and three-image checks on the first corrected APK. All five expected warnings appeared after comparing and confirming unedited drafts. This is a selected demonstration. Other prices, especially when decimal points disagree, can still be missing.

These examples were selected for demonstration and informed development. They cannot estimate accuracy or consumer impact. An image cannot verify a deadline, an inventory count or whether cancellation actually works. Check the original before acting.

- **Fashion Nova** — The cart says items are in high demand. A screenshot cannot establish how many are available.
- **Orthofeet** — The product page urges shoppers to hurry without giving a stock count.
- **Leesa** — A discount popup asks for an email alongside a countdown. The study reported that the offer persisted after expiry.
- **JustFab** — The offer shows a countdown. The researchers reported that the offer was still available when the timer ran out.
- **1-800-Flowers** — The Passport terms state that paid membership renews annually and describe cancellation by email. An exception applies to some promotions. The warning covers billing, not the difficulty of cancelling.

## Earlier observations

Test build 50999dc. APK SHA-256 `d250bf5a21c4a572e2288c516e6d0602ae77054028853c7f911a49d8f617c67e`. The links open original study PNGs. Save the PNG itself rather than capturing this report.

| Historical screen | Expected cue | Observed after Analyse text | Reading notes |
|---|---|---|---|
| [Fashion Nova](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/hd-1.png) | Stock claim | Stock claim — Pause and compare prices. | Read “in high demand” and 09:43. First word of the sentence was garbled. |
| [Orthofeet](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/ls-2.png) | Stock claim | Stock claim — Pause and compare prices. | Read “Hurry, limited quantities left!” The displayed product price was missing from the draft. |
| [Leesa](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/urgency-2.png) | Time pressure | Time pressure — Pause and compare prices. | Read the expiry and limited-time wording. The timer digits were missing. |
| [JustFab](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/urgency-1.png) | Time pressure | Time pressure — Pause and compare prices. | Read “OFFER ENDS IN”. The countdown was not preserved as a clock value. |
| [1-800-Flowers](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/o2.png) | Recurring charge | Recurring charge — check when payments stop. | Read “automatically renewed annually”. This is a billing alert, not a cancellation warning. |

The earlier build 72f7172 showed “Screenshot incomplete” for Fashion Nova despite reading the demand wording. It already flagged annual renewal in the Passport terms. Build 50999dc adds urgency and scarcity cues in English shopping text. The other three examples had no earlier phone baseline. During rapid sharing the previous draft appeared twice. Those attempts were discarded. Match the preview and wording to the new image before confirming. All five PNGs matched the source files byte for byte on the phone. Each reported result used the unedited OCR draft after comparison and confirmation. Five of five triggered the expected warning.

---

<a id="chapter-ml-notes"></a>

# Technical supplement · Binary passage screening

This experiment extends the original paper draft. Its unit is an English **passage** with at least one category of concern. The earlier paper scores individual **category labels**, so Table 1 of that draft is a different task. Both evaluations reuse familiar fixtures and cannot demonstrate generalisation.

## Method

Run node tools/train.js from the project root. The script uses dev (53), heldout (40) and test (36) as training examples because all three had already informed project development. Training labels are 1 if the existing category array is nonempty and 0 otherwise. No user submissions are included.

The script lowercases English tokens, excludes a short list of frequent terms and normalises selected verb forms. It constructs word unigrams and adjacent bigrams. Each count is weighted by 1 + log((1 + N)/(1 + document frequency)) and L2-normalised. The 1,576 features and weights are fitted using only the 129 training examples. The browser uses the generated web/ml.js without uploading input.

Logistic regression and a linear support vector classifier use balanced class weights, L2 regularisation (0.002), 400 deterministic full-batch updates and a decaying step size. Each classifier flags nonnegative decision scores. Fewer than two recognised features produces an abstention. The binary comparison treats an abstention as no additional alert. The combined decision flags a passage if the original rules fire or both classifiers agree on a flag. The policy checker preserves the original rule score and shows model agreement separately. A passage-level alert cannot identify the legal meaning of a specific clause.

## Regression results

The 30 examples in labelled-final.json contain 18 positive and 12 negative passages. There are 19 expected labels because a passage can have multiple labels. Exact duplicate text across training and regression files is checked. Existing examples influenced development and feature choices. No independent holdout is claimed.

| Method | TP | FP | TN | FN | Binary F1 |
|---|---:|---:|---:|---:|---:|
| Rules alone | 12 | 0 | 12 | 6 | 0.800 |
| Logistic regression | 15 | 4 | 8 | 3 | 0.811 |
| Linear SVM | 16 | 5 | 7 | 2 | 0.821 |
| Rules or dual-model agreement | 17 | 4 | 8 | 1 | 0.872 |

The combined approach identified five more positive passages than the rules alone and flagged four additional benign passages. Its precision was 17/21, with recall 17/18. The decision to display a separate review hint reflects this trade-off. A future evaluation must freeze both classifiers, separate providers, retain benign counterexamples and use independent review. Consult [the collection protocol](#chapter-protocol). The current held-out runner in tools/research.js covers the original rule comparison only. A new held-out ML run has not been conducted.

## OCR and accessibility checks

Pinned npm packages are tesseract.js 6.0.1, tesseract.js-core 6.0.0 and @tesseract.js-data/{eng,hin,kan} 1.0.0. tools/bundle-ocr.js embeds the runtime, worker, non-SIMD LSTM WebAssembly core, compressed English, Hindi and Kannada models and attribution. The worker serves its language data from memory. Unrecognised requests are blocked. The reader drops lines with nonfinite or below-75 mean word confidence and rejects too little text, unreadable files and unsupported sizes. This is a heuristic rejection threshold, not a calibrated guarantee. Errors in a single amount can pass. User review is required before analysis.

The browser test uses clean and mixed-script canvas samples, an empty image, a deterministic noise pattern and Chrome PNG screenshots of fictional Hindi and Kannada checkouts at 390 CSS pixels wide. It checks the full monthly payment phrase, including 249, offline in the standalone file and cached PWA. On a separate Kannada canvas sample the model read ನಿಮ್ಮ as ವಿಮ್ಮ. Always compare the extracted wording with the original. It checks editing, clearing previous findings, offline operation and refusal text. These cases do not constitute an OCR accuracy benchmark. Text-to-speech unit tests use simulated voices. Native pronunciation, real screen-reader use, physical phone installation and comprehension require human checks.

---

<a id="chapter-mobile-baseline"></a>

# TrustLens mobile baseline · Days 1–2

Audited commit c62fcfc on Windows with Node 24.17.0 and npm 11.13.0. README.md is a three-line index. Its links resolve. The detailed claims below come from documents/SETUP.md and the offline edition. No product changes or human study.

## Five gaps in priority order

| Priority | Finding and reproduction | Acceptance check for a future fix |
|---|---|---|
| 1 · High | **The result can reassure before it explains.** In the offline checker, pasting “The meeting starts at noon in the library.” showed 0 and “Low risk” above the caution. The warning about missed clauses is present farther down. See web/app.js lines 131–138 and src/i18n.js line 22. | Open a no-match result on a phone. Show the scope and limitations first, omit the safety grade and give one concrete check. Keep unavailable and incomplete states distinct. |
| 2 · High | **Linked policies can leave the current site.** SETUP.md line 89 says only the site’s own policies are fetched. In a local DOM probe, a fictional store’s Privacy policy link to terms.example with a fictional ref query was selected unchanged. src/content.js lines 341–358 and 458–461 pass the URL to the background reader. src/background.js lines 45–51 omit cookies and referrer but follow redirects. The probe made no external request. This demonstrates URL selection, not a confirmed leak of page text. | Test same-origin, off-origin, query-bearing and redirected policy links. Restrict automatic requests to reviewed destinations and fail closed for unexpected targets. Explain any separate opt-in for external policies. |
| 3 · High | **Warnings are missed.** The frozen regression run found 12 of 19 reference category occurrences, with seven misses and zero false alerts. SETUP.md line 82 accurately reports rounded recall. These are category counts across 30 examples. | Preserve the regression floor. Measure recall and false alarms on provider-separated, independently labelled material. Rule authors must not tune on the frozen set. |
| 4 · High | **The result asks the reader to prioritize.** The offline built-in sample showed seven findings, score 90 and “Severe risk”. web/app.js lines 131–148 render every finding. The time needed to decide is unknown. | Put one next step and at most three reasons first. Keep the remaining evidence available under details. Measure time and comprehension on an actual low-end phone. |
| 5 · Medium | **No incoming Android share target.** The parsed web/manifest.webmanifest starts at /#home and has no share_target. File upload and paste exist in web/app.js lines 153–214. OCR uses English data in web/ocr.js line 60. | Test Android sharing, upload and paste online and offline. Verify that shared material never reaches a server even with an absent or outdated worker. Preserve editable text and language failure messages. |

### Additional documentation correction

SETUP.md line 71 describes a score threshold of 50 and a high finding. The actual guard in src/content.js lines 566–589 also pauses for medium findings. An isolated handler probe using a mocked trusted Pay event, score 20 and one medium preselected box opened the pause dialog. This probe did not simulate a financial transaction. Confirm the intended rule before correcting the guide.

## Baseline evidence

Selected output from the local commands, with the final set used only through the evaluator.

```text
npm test
ℹ tests 90
ℹ pass 90
ℹ fail 0
npm run eval
fixtures/labelled-final.json: 30 examples  micro P=1.00 R=0.63 F1=0.77
web-e2e exit 0
e2e exit 0
cache-e2e exit 0
ocr-e2e exit 0
```

The checked-in offline HTML matched tools/offline.js build() exactly. Local JSDOM probes used the shipped HTML. The Chrome dummy loan page reported a completed check and score 99, consistent with the setup demo. The web suite exercised keyboard interaction, printing, narrow layout and offline simulators. The cache test verified three scripts and preservation of unrelated caches. Offline OCR passed the standalone and cached app tests. Hindi and Kannada screenshots produced the English-only failure message. Chrome cleanup reported a process termination warning after the web run, which exited 0. These checks cannot establish usability, legal compliance or real-world impact.

## Days 3–4 handoff

Invite five consenting people individually. Prefer adults. Obtain guardian consent and participant assent for a minor. Use fictional content only. Permit stopping or skipping at any time. Record no names, screenshots, personal documents or account details.

Give everyone the same prompt. “Imagine you are about to accept this fictional offer. Use TrustLens to decide what you would do next and why.” Start timing when they see the home screen. Stop when they state an action. At 30 seconds record whether they have an answer, then allow them to continue. Ask what they think was checked and what remains uncertain. Record assistance separately.

| Anonymous attempt | Input route | Seconds to action | Action and explanation | Needed help | Confusing step | Understood limits |
|---|---|---|---|---|---|---|

No observations have been collected. Keep the sheet local and summarize only anonymous themes for review. Do not publish participant notes.

---

<a id="chapter-ocr-evaluation"></a>

# Local screenshot recognition

## Study design

This is a paired software benchmark. It contains no participants, account information or user images. The policy classifier and its 30-example regression set play no role in OCR scoring.

Commit 8bf119b fixes the [development and evaluation images](../../tests/fixtures/ocr/) before work on the reader. Each split contains 12 different screenshots. Each covers English, Hindi, Kannada, a mixed checkout and a dark mixed page, small text, a long page, sparse layouts and faint JPEGs. Six additional stress images were added during development only. They are reported separately. Chrome rendered authored fictional sentences and prices using local fonts. The generator checks rendered DOM text against the source, checks layout bounds and reference phrases, then saves pixel hashes. The scorer checks each hash. This verifies the render input mechanically. Independent transcription and native-language review are pending. The two splits reuse templates and some words. These are small paired probes, not independent samples of real apps.

Run from the repository root with the installed packages and CHROME set to your Chrome executable. Use the committed screenshots. Regenerating them can change fonts or rasterization. The generator refuses to overwrite existing fixtures. On Windows use npm.cmd if PowerShell blocks npm.ps1.

```
node tools/ocr-eval.js development 9b2c281 data/dev-before.json
node tools/ocr-eval.js development 8c3631a data/dev-structured.json
node tools/ocr-ablate.js de24bf6
node tools/ocr-eval.js development current data/dev-after.json
node tools/ocr-eval.js stress current data/stress-after.json
node tools/ocr-eval.js frozen 9b2c281 data/before.json
node tools/ocr-eval.js frozen current data/after.json
node tests/ocr-e2e.js
node --test tests/adaptive-ocr.test.js tests/ocr-metrics.test.js
```

Create the ignored data directory first if absent. The ablation command reruns the recorded development experiments and writes reports under documents/research/ocr. Use a scratch checkout to preserve archived measurements.

## Scoring

[Per-image records](ocr/) include emitted text, failure and partial-read status, source and manifest digests, edit counts, timing and sampled memory. The runner loads the packaged Tesseract models in an offline Chrome page and rejects HTTP requests. The original reader uses its English default for mixed pages. The new reader uses explicitly selected mixed mode. Known language is supplied for single-language pages. No manual corrections are scored. Mocks in access.test.js and adaptive-ocr.test.js test control flow, confidence, coordinates and review, and contribute no accuracy observations.

- Character and word error rates divide total Levenshtein edits by total reference Unicode code points or whitespace tokens after NFC and whitespace normalization. Case and punctuation matter. Combining marks count separately. A refused page scores as empty.
- Exact amount counts require the complete number, including the annotated currency, grouping and decimal punctuation. A withheld amount is a miss. Raw alternatives do not count. This measures recall of references, not absence of spurious numbers.
- Phrase recall counts exact normalized reference substrings. The missing-line proxy counts a line when no output line lies within 40% character edit distance of it. Splits, merges or badly damaged text can count as missing. Similar lines may share a match. Review scroll text for duplicates separately.
- Timing spans the read call including decode, local model startup, retries and selection. It excludes file choice, initial page load and user review. Memory is the largest sampled sum of working sets for processes in the dedicated Chrome instance, sampled approximately every 250 ms via Windows process counters. This includes browser overhead and can count shared pages more than once. It can miss brief peaks. These single desktop runs do not estimate Android memory or guarantee latency.

## Development decisions

The old reader dropped every line below 75 mean word confidence and rejected many short English labels. Development character error was 20.5%, word error 24.1%, exact amounts 6/10, phrase recall 10/19 and line misses 9/42. The structured stage retained short labels, preserved raw hypotheses and added the three-model option. Character error fell to 4.1% and phrase recall reached 13/19. Amounts stayed 6/10.

The initial adaptive trial in dev-adaptive.json lost two correct amounts. A subsequent tile experiment in dev-refined.json accidentally compressed a whole page into the first tile and repeated its lower half. Both were rejected. dev-repair.json fixed the tile origin but still lost a correct faint price. These early reports are diagnostic snapshots only. The checkpoint de24bf6 corresponds to dev-trial.json. Compare the following paired feature removals against that checkpoint, using only its affected cases. The runner records the exact source hash of each removal. Timing for these development runs varied with competing jobs.

| Change removed | Observed effect | Decision |
|---|---|---|
| Mixed models | English alone missed four of seven lines on the two mixed screens. | Offer mixed as an explicit experimental choice. |
| Overlapping tiles | Four character errors on the scrolling page versus zero with tiles. | Use 160 source pixels of overlap and deduplicate by position. |
| Line crops | The mistaken 240.00 survived for a 249.00 price. A line crop disagreed. | Withhold the conflicting price. This increases edit distance but avoids emitting that wrong amount. |
| Binary threshold | Four edits instead of 13 on the faint English JPEG. | Disable by default. Permit an explicit comparison, never overwrite the source. |
| Alternative layout modes | Forcing block mode left the sparse and single-line edit counts unchanged. | No general accuracy claim. Restrict alternate segmentation to uncertain reads or user-requested comparison. |
| Contrast and inversion | No measured gain on the dark mixed or small sample. The threshold combination damaged a JPEG. | Avoid unconditional second passes. Use these transforms as rescue candidates and preserve disagreements. |

Raw Tesseract confidence is not a calibrated probability. The editable draft keeps readable words alongside flagged uncertainty. A low-confidence financial line or a numeric conflict is withheld from that draft and retained in the inspection panel. Word boxes map to original image coordinates. A missing or wrongly read currency symbol is never inferred from the surrounding language.

The worker caps the processed canvas at about 3.5 megapixels and a 3,000-pixel long side. Input is limited to 8 MiB and 16 megapixels after bitmap decoding. Very tall strips above 12,000 pixels are rejected. Each read uses a single recognizer, bounded tiles, up to two targeted crops and a 60-second total deadline. Decoding can still allocate the full bitmap before the dimension check. Mixed mode loads three model files. Actual low-memory Android behavior, image metadata variations and native pronunciation remain unverified. The app retains the current source and raw readings in memory for review. Clearing, replacing or leaving the checker releases the review state. No public OCR service is used.

## Paired results

The reader was locked at 512cc4b before examining frozen outcomes. Compare the [original drafts](ocr/frozen-baseline.json) at 9b2c281 and [locked drafts](ocr/frozen-final.json). The metric test recalculates both tables from the stored text. The real-model browser test separately exercises the offline HTML and cached web app, including review, highlighting, cancellation and threshold comparison.

| Frozen metric | Original | Adaptive |
|---|---:|---:|
| Character edits / 1,081 | 206 (19.1%) | 43 (4.0%) |
| Word edits / 181 | 39 (21.5%) | 13 (7.2%) |
| Exact amounts | 6/10 | 6/10 |
| Important phrases | 12/19 | 14/19 |
| Missing-line proxy | 9/42 | 3/42 |
| Mean / slowest read | 2,162 / 4,203 ms | 1,877 / 4,616 ms |
| Peak sampled browser working set | 754 MiB | 752 MiB |

The two mixed pages explain 133 of the 163 fewer character edits (140 to 7). The other ten improved from 66 to 36 edits. Dark and sparse pages each fell from 13 to zero errors. Small text stayed at zero on this pair. Mixed recognition still substituted Latin characters for some Kannada. One Kannada line gained a character error. These observations cannot establish a general gain on unseen providers or devices.

**Price recovery did not improve overall.** The long page recovered 359.25 from a reading of 35025, but the compressed JPEG lost a previously correct INR 86.90. Both readers omitted ₹ 2,735.40 on the English and Hindi bills and read a faint 359.25 as two numbers. Confirmation remains necessary even if two passes agree.

| Development runs | CER | WER | Exact | Phrases | Line misses | Mean ms | Peak MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Original](ocr/dev-baseline.json) | 20.5% | 24.1% | 6/10 | 10/19 | 9/42 | 2,060 | 787 |
| [Adaptive](ocr/dev-final.json) | 3.9% | 6.2% | 6/10 | 15/19 | 3/42 | 4,887 | 818 |
| [Stress original](ocr/stress-baseline.json) | 19.6% | 27.8% | 1/5 | 9/11 | 3/16 | 4,935 | 795 |
| [Stress adaptive](ocr/stress-final.json) | 21.7% | 27.8% | 1/5 | 9/11 | 4/16 | 3,107 | 781 |

Stress character error increased when the reader withheld a wrong amount. Two readings of INR 195.00 still gave 125.00 and 185.00. A [diagnostic extra crop](ocr/stress-dark.json) failed to correct those substitutions. They illustrate why agreement and high confidence cannot certify prices. Development timing varied with other workloads. Neither latency nor memory improvement is established. Early adaptive, refined, repair and dark diagnostic records are exploratory snapshots. Use the committed trial for reproducible component comparisons.

For a repeat, keep this split closed to further tuning. Have independent readers check the references, collect a new separately frozen fictional set with different templates and test on low-memory Android hardware. Include currency-only lines, tiny punctuation and repeated adjacent fees. Record wrong amounts separately from withheld amounts and ask native speakers to review the Hindi and Kannada prompts.

---

<a id="chapter-phase-1"></a>

# TrustLens • Evidence roadmap and reliability audit

This historical audit describes the earlier reader. See the [paired screenshot evaluation](#chapter-ocr-evaluation) for the current pipeline, price errors and remaining validation.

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

The existing confidence filter still discards uncertain lines. The new notice can only report skipped lines present in OCR output. It cannot detect completely missed lines or a confidently misread decimal. No currency correction is guessed. Hindi and Kannada prompts await native review. See the [physical phone checklist](../guides/README.md#chapter-manual-checks).

Review II evidence addresses engineering design, validation, implementation, ethics and documentation. The intended societal benefit is checking the actual amount before a decision. Participant learning, device operation and financial benefit remain unmeasured.

### Observed currency failure

A separate offline Chrome diagnostic rendered three fictional payment pages at 480 CSS pixels and 2× device scale with ₹ 1,249.50 on a separate line. Raw English recognition produced 31,249.50, Hindi produced र 4,249.50 and Kannada produced ಕ 1,049.90. All three amounts fell below the existing 75 confidence threshold and were omitted. The Kannada sentence also substituted a digit for a letter mark. These are failures to transcribe the amount even though the incomplete-read safeguard worked. The test accepts an accurate number or a flagged omission and rejects wrong digits. It does not certify currency-symbol accuracy.

### Files and checks

- web/ocr.js handles numeric lines and skipped-line notification. web/app.js and web/styles.css cover explicit comparison, error recovery and busy state. web/sw.js and the offline HTML are generated.
- tests/access.test.js exercises controlled OCR output and interaction states. tests/ocr-e2e.js runs the model, layout and offline checks.
- documents/SETUP.md, guides/ACCESSIBLE-EDITION.md and guides/MANUAL-CHECKS.md cover verification and physical tests. research/REVIEW-II.md corrects release history. This audit and documents/PROGRESS.md record the evidence.

---

<a id="chapter-phase-2-regional"></a>

# Regional detection and policy comparison

The shared local checker in src/regional.js handles selected recurring deductions, processing fees and restrictive cancellation wording. Live pages combine transaction headings, payment controls or consent and clause cues. A word like शुल्क or ಶುಲ್ಕ alone is insufficient. Regional findings quote the visible wording. The web and popup checkers accept pasted text. Roman Hindi is treated as Hinglish, not a new OCR model. Select English OCR for Roman text and verify it first. Explanations use the existing English, Hindi or Kannada setting. Native review is pending.

Try these fictional examples, then repeat with zero fees or explicit denials.

- प्रोसेसिंग शुल्क ₹५०
- ಪ್ರತಿ ತಿಂಗಳು ₹249 ಕಡಿತವಾಗುತ್ತದೆ
- Cancel karne ke liye branch jana hoga

The regional checks are limited to selected patterns. Spelling variants, long spans and text split across controls can be missed. A denial can suppress another cue in the same sentence. The full linked-policy classifier stays English. No new permissions or remote services.

## Fixed-engine comparison

Run `node tools/policy-comparison.js` to reproduce [aggregate results and category counts](phase2-comparison.json). A separate scorer compares predicted category sets against the existing labels. The engines were unchanged. All four sets were previously available during development, including the set named heldout. These 159 rows are regression evidence only.

| Set | Rows | Default TP / FP / FN | Claude TP / FP / FN | Default at 40 columns | Claude at 40 columns |
|---|---:|---|---|---|---|
| dev | 53 | 36 / 0 / 0 | 36 / 0 / 0 | 22 / 0 / 14 | 22 / 0 / 14 |
| heldout | 40 | 24 / 0 / 0 | 24 / 0 / 0 | 11 / 1 / 13 | 11 / 1 / 13 |
| test | 36 | 23 / 0 / 0 | 23 / 0 / 0 | 12 / 0 / 11 | 12 / 0 / 11 |
| final | 30 | 12 / 0 / 7 | 19 / 0 / 0 | 5 / 0 / 14 | 6 / 0 / 13 |

The 40-column test inserts hard newlines between words. It simulates copied or extracted text, not visual wrapping in CSS. The additional wrapped condition puts every word on its own line. Both engines missed all 19 final labels in that extreme condition. Claude's original final F1 was 1.000 versus 0.774. At 40 columns it was 0.480 versus 0.417. Keep the default while assessing line-break handling and unseen providers.

No completed human packets were available. Follow the [independent protocol](#chapter-phase-3) and run `node tools/policy-comparison.js PRIVATE_FOLDER` on the reviewed sources, a, b and final JSON packets outside the repository. The script reuses the existing reconciliation and eligibility checks. A custodian must separately verify reviewer independence and lock both engine hashes before collecting outcomes. No participant or societal impact is claimed.

---

<a id="chapter-phase-2"></a>

# Phase 2 • Can I recognise an unwanted charge on my own?

## Try the learning check

Open [the offline app](TrustLens-offline.html) and choose **Practise → Compare my skills before and after practice**. The quick quiz still works separately. The two scored rounds are in English. The middle practice uses the existing interface language. Select that language before starting. The Hindi and Kannada drafts await native review.

1. Choose A then B or B then A. For a future approved study, alternate assigned order across consenting adults and balance the groups as closely as possible. The app cannot balance order across devices by itself.
2. Answer six fictional decisions without the checker. Select one action and one explanation per decision. The final answer closes the round. No answer feedback appears before then.
3. Optionally report help. Review missed topics and expand the answer key if desired. Practise with the existing six interactive examples. Their immediate feedback and practice scores are excluded from both measurements.
4. Start the second round when ready. Try six different decisions independently. Review both sets and the suggested next skills.
5. Optionally download the JSON file locally. No upload is built in. Leaving the route, reloading, switching language or choosing Clear discards the in-memory trial. A downloaded file remains under your control.

## What the report means

Each set covers optional extras, renewal, processing fees, cancellation, permissions and a harmless one-time purchase. Item order varies. Structural matching does not demonstrate equal difficulty. English reading ability and guessing can affect results.

| JSON field | Meaning |
|---|---|
| version, order | Schema version and assigned sequence AB or BA |
| before, after | Each contains a set letter and the fields below |
| score | 0–6, one point only when the action and its selected reason are both correct |
| actionsCorrect, actionsIncorrect | Decisions alone, summing to six |
| reasonsCorrect | Correct multiple-choice explanations out of six |
| falseAlarms | 0 or 1, stopping the one harmless purchase. Review this separately from score. |
| seconds | Rounded elapsed time from starting that round to its sixth response, including interruptions but excluding practice |
| help | Voluntary yes, no or null for unanswered. Null does not mean independent. |
| items | Topic and three booleans for correct action, correct reason and false alarm |
| gain | After score minus before score, from −6 to +6 |

The download contains no names, contact fields, timestamps, raw wording, free text or device IDs. A small group's patterns or timings may still distinguish an individual. Keep files private. No automatic collection, cross-session tracking or abandoned-session export. Record incomplete attempts separately and only under an approved protocol.

## Evidence and limitations

The implementation reuses the Practise route, local quiz, offline builder and service worker. web/literacy.js holds the items and scoring. web/app.js and web/styles.css handle the flow. web/index.html, tools/offline.js, web/sw.js and the standalone HTML deliver it. Tests are in tests/literacy.test.js, tests/literacy-ui.test.js and tests/literacy-e2e.js.

Run npm test and npm run eval. With CHROME set, run node tests/literacy-e2e.js. Automation checks scripted answers, withheld feedback, help, score calculations, reset, export contents and offline keyboard paths. It supplies no participant evidence. The policy regression metrics do not measure learning.

Pending checks include physical Android downloads, TalkBack, comprehension, equal difficulty, translation review and familiarisation effects. One harmless item per round is a limited false-alarm measure. A short paired exercise cannot establish long-term learning or financial savings. Seek guide approval before research recruitment.

For BMSIT Review II, demonstrate engineering and implementation through the offline workflow, validation through reproducible scoring, ethics through optional local-only export, and documentation through this protocol. The societal goal is independent decision-making. **Awaiting participant evaluation.**

---

<a id="chapter-phase-3"></a>

# Phase 3 • Independent evaluation handoff

**Status — awaiting independent source collection and human review.** No independent performance or participant outcomes are available. Use this procedure for the six-method comparison. Keep the older three-method manuscript snapshot for reproduction.

## What is measured now

Run `node tools/independent.js regression` on Node 24.17.0. The [aggregate regression report](phase-3-regression.json) includes per-category support, confusion counts, precision, recall and F1. The frozen 30 English passages are familiar regression cases. No training or rule adjustments used their contents in this phase. Two development checks came from the existing YouTube billing-cycle and Netflix customer-choice excerpts in [public development data](public-dev.json). Both previously failed and now pass. Their providers remain excluded from evaluation.

| Passage screen | TP | FP | FN | TN | Precision | Recall | F1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Keywords | 9 | 5 | 9 | 7 | .6429 | .5000 | .5625 |
| Regex | 11 | 1 | 7 | 11 | .9167 | .6111 | .7333 |
| Contextual rules | 12 | 0 | 6 | 12 | 1.0000 | .6667 | .8000 |
| TF-IDF logistic | 15 | 4 | 3 | 8 | .7895 | .8333 | .8108 |
| Linear SVM | 16 | 5 | 2 | 7 | .7619 | .8889 | .8205 |
| Rules or agreement of both models | 17 | 4 | 1 | 8 | .8095 | .9444 | .8718 |

The binary task asks whether any warning applies. There are 18 positive and 12 benign passages. A wrong topic on a positive passage can still count as a binary hit. The combined method found five more positives than the rules and raised four additional false alarms. This does not establish that switching methods would help users. A model abstention adds no alert and is counted separately. The combined method retains rule alerts. See [training details](#chapter-ml-notes).

The category task counts each distinct passage and label combination. There are 19 reference labels. Only keywords, regex and contextual rules predict categories. Their micro F1 scores were .5714, .7097 and .7742. The rules detected 12 labels and missed seven with zero false positives. Undefined ratios are null. Small category counts make estimates unstable.

## Before collecting anything

A custodian independent of rule development should freeze this commit, the date, group map, sampling plan and codebook. Assign whole provider families before reading model outputs. Reserve 40–50 matched pairs across the five areas below, aiming for 8–10 pairs per area. Each pair needs one concern and one benign lookalike. Use distinct public English passages. Include direct lender deductions as well as subscriptions. More complete pairs may be added before freezing. Avoid overrepresenting a single publisher. Keep an exclusion log, including unavailable pages and ambiguous material.

Use a private, unsynced directory outside the repository. The custodian runs the following commands separately, from the project root. Keep the same checkout and line endings during the exercise. Each output is created once. Use a fresh directory for a revised study.

1. Create an empty private folder. Run `node tools/independent.js init <folder>` with its path in place of the placeholder. This creates 80 empty entries in sources.json. Keep opaque string IDs unrelated to outcome. Randomise IDs before distribution so IDs cannot reveal pair membership.
2. For each row supply provider (canonical owner group), split (test), pair (opaque shared string), url (public HTTPS link), date (retrieval YYYY-MM-DD), region, heading, context and t. Include effective date in effective if known. Put the complete decision-relevant passage in t, including exceptions, negation and conditions. Only t reaches the classifiers. Context records provenance and surrounding meaning. Do not include personal material, private URLs or tokens. Use additional dev rows for any new development providers. They do not count toward 80.
3. Audit common owners, country sites, aliases and boilerplate manually. Exclude known development providers and previous fixtures. The software checks provider names, known publisher roots, hosts and normalised text. It cannot verify web access, ownership, paraphrases, dates of publication or review independence.
4. Run `node tools/independent.js prepare <folder>`. Record both fingerprints privately. Supply a.json and b.json separately to two independent fluent readers. Keep final.json with the adjudicator. Do not share other decisions or predictions. Rows are independently shuffled and omit pair membership. Source and method changes invalidate packets.
5. Each reader changes only labels and reason in their own packet. Use exact IDs in a JSON array. An empty array means explicitly benign. Null means unfinished. Supply a short rationale even for benign decisions. Preserve the original decisions and avoid names.
6. After both packets return, run `node tools/independent.js reconcile <folder>`. The private disagreements.json lists differences and both reasons without model outputs. An adjudicator completes every row of final.json, including reasons for resolving disagreements and any override. Do not change labels to satisfy quotas. If a pair is unsuitable, document the exclusion and apply the prespecified replacement procedure before seeing any predictions. Retain the original audit trail.
7. Run `node tools/independent.js score <folder>` once after the audit. It checks completeness, source integrity, pair balance and topic coverage. Preserve report.json privately. Inspect exact agreement and category disagreements before interpreting performance. Release aggregate evidence only after disclosure review and approval. Do not expose unseen clauses or decisions to rule authors. Never tune against this set.

## Coding rules to approve before collection

| Area | Positive condition | Boundary |
|---|---|---|
| auto_debit | Future automatic charges, repeat billing or lender authority to withdraw | Exclude separately approved payments and denied renewals |
| high_cost | Open-ended additional fees or an explicitly stated processing fee of at least 5% of principal for this study | Record ordinary fixed disclosed costs separately. The threshold is a proposed coding convention, not a legal limit |
| cancellation_obstruction | Extra conditions restricting how or when service can be stopped | A routine cancellation instruction alone is insufficient |
| non_refundable | A stated loss of the right to recover a payment | Ending future billing alone says nothing about past refunds |
| Privacy and consent | Use the specific data and consent IDs below | Distinguish collection, transfer, sale and inferred permission |

Use contact_access for address book or messaging access, sensitive_data for sensitive material, data_sale for exchange for value, data_sharing for other third-party transfer, tracking_retention for tracking or prolonged storage and consent_override for inferred permission. Do not double-count a sale as ordinary sharing. Label multiple distinct effects only when independently supported. Follow the [full annotation guide](#chapter-protocol) for other categories. A benign row has no concern across all 15 labels. Record ambiguity for adjudication. The comparison is educational and does not determine legality or provider quality.

## Review II evidence

Engineering and validation evidence includes source checks, two-reader workflow, method fingerprints, frozen regression results and tests. Ethics evidence includes local-only processing and withholding raw material. Documentation includes this protocol and [the learning check](#chapter-phase-2). The matched sample cannot estimate population prevalence. Independent review, practical comprehension, physical devices and participant benefit remain unverified.

---

<a id="chapter-phase-4"></a>

# Phase 4 • Inclusion and accessibility review

## What to try

Open the [offline application](TrustLens-offline.html) and choose **Check text or image**. Set the interface language before entering text. Changing languages clears the page. Paste one of the fictional examples below, or choose the correct screenshot language and upload a cropped fictional image. Compare every amount, decimal, date and condition against the original. Correct errors and tick the confirmation. Edits reset confirmation.

Choose the experimental Hindi / Kannada button for three local checks. It appears for Devanagari or Kannada script. The regular Analyse button runs the English checker. The extension, English models and frozen Phase 3 evaluation are unchanged. Hindi and Kannada rules, examples and translations await independent fluent review.

| Topic | Hindi draft | Kannada draft |
|---|---|---|
| Recurring payment | आपके खाते से हर महीने 249 रुपये काटे जाएंगे। | ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ. |
| Processing fee | ऋण से ₹500 प्रोसेसिंग फीस काटी जाएगी। | ಸಾಲದಿಂದ ಪ್ರೊಸೆಸಿಂಗ್ ಶುಲ್ಕ ಕಡಿತ ಮಾಡಲಾಗುತ್ತದೆ. |
| Cancellation | रद्द करने के लिए केवल शाखा में जाना होगा। | ರದ್ದು ಮಾಡಲು ಶಾಖೆಗೆ ಹೋಗಬೇಕು. |

Every match quotes the original span, explains the possible consequence and suggests a check. A processing fee is a prompt to confirm the amount. Its presence alone establishes no wrongdoing. The local speech reader excludes quoted sources. Screen readers can still read the quote on request. Printing hides the quoted wording.

## What the checks can miss

The checker looks for paired cues in the same short span. It preserves decimal points and line breaks in evidence, suppresses common negations and zero fees, and returns one excerpt per topic. For mixed text, run each language check separately. Different scripts do not reliably identify languages. Transliteration, unrecognised exceptions, multiple conditions in a single sentence, passages longer than 360 characters without a boundary, OCR substitutions and multiple fees can produce misses or false alarms. Manually check the next charge, total and cancellation steps even if no phrase matches.

The [development probes](../../tests/regional.test.js) include 12 authored triggers, 21 controls and additional boundary checks. One regression exercise found that a trailing group of zeros in ₹1,000 could suppress a real fee cue. The matcher now ignores grouping commas between digits while preserving the original quotation. Separate tests cover Latin and Kannada digits. These were written alongside the rules. They do not measure independent precision or recall. The English regression results cannot establish regional accuracy.

## Targeted WCAG 2.2 review

Reference • [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/). The scope is the web checker, shared controls and selected practice paths. This is a partial technical audit. No conformance or usability certification is claimed.

| Area and criteria | Evidence and change | Remaining human check |
|---|---|---|
| Contrast 1.4.3, 1.4.11 | Checker field boundary against field background improved from 1.40 to 6.89 in light mode and 1.75 to 8.64 in dark mode. High contrast measured 21.00. Sampled lead, quote, action and input text checked at 4.5 or higher. | Inspect every control state, native picker and forced colours. |
| Text scaling and reflow 1.4.4, 1.4.10 | The narrow textarea now inherits senior text size. Chrome checks document overflow at 320, 360, 390 and 768 CSS pixels and doubled root font at 320. | Check real browser zoom, OS font settings, clipping and rotation. |
| Keyboard and focus 2.1.1, 2.4.3, 2.4.7, 2.4.11 | Keyboard activation, visible outline, focus on the live result and Escape in settings are exercised. Language selection now precedes navigation in DOM and visual order. | Check the full tab sequence and obscured focus with a virtual keyboard. |
| Labels, order and errors 1.3.1, 1.3.2, 2.5.3, 3.3.1, 3.3.2, 4.1.2, 4.1.3 | Removed the conflicting textarea name. Localised menu, settings and language names. Reviewed missing confirmation, blank input and announced results. | Verify announcements once, in order, in TalkBack and NVDA. |
| Target size 2.5.8 | Visible buttons, inputs, selects and navigation sampled at 24 CSS pixels or larger. | Check real touch use, adjacent targets, links and extension controls. |
| Language and speech 3.1.1, 3.1.2 | Source quotations carry script-associated language tags. Tests simulate local voices, suppress remote voices and check that the app does not speak the pasted amount. | Listen to installed voices offline. Ask fluent speakers to explain each warning and action. |

`web/regional.js` contains the rules. The checker and shared reader use web/app.js, web/index.html, web/access.js and web/styles.css. The service worker and offline builder include the new module. The extension permissions and community reporting settings did not change.

Run `npm test`, `npm run eval` and, with CHROME set, `node tests/inclusion-e2e.js`. See [manual checks](../guides/README.md#chapter-manual-checks) for remaining device work. Record errors and unsuccessful attempts as well as successes.

For Review II, use the before/after contrast measurements for engineering validation, the editable offline checker for implementation and the explicit scope limits for ethics. Inclusion remains an intended contribution. Human comprehension, participation and prevented losses are unmeasured.

---

<a id="chapter-phase-5"></a>

# Phase 5 • Evidence for Review II

Open [the standalone app](TrustLens-offline.html) and select **Evidence**. The same page is available at `#research` on a local build. Use the branch copy for demonstration. Production, previously built ZIPs and the APK have not been updated for this phase.

## A two-minute demonstration

1. **Educational evidence.** Ask whether a first-time shopper can recognise an unwanted charge independently after practising. Expand **How learning is measured**. Explain that both a correct choice and a correct reason are required. A refusal on the harmless purchase counts as a false alarm. **Awaiting participant evaluation.** The local report describes one exercise. It cannot establish sustained behaviour change or financial benefit.
2. **Inclusion evidence.** Show the three interface languages. Explain that the scored scenarios are English. The regional checker covers three topics experimentally. Point out that using speech depends on an installed local voice. Demonstrate larger text. Physical phone use and comprehension remain open questions.
3. **Engineering evidence.** Show the incomplete screenshot example and expand **What can I check when the tool misses something?** Pick the refund item. Ask what the shopper could check before paying. Compare passage-level results with individual category counts. One passage can have multiple labels. Use the CSV or JSON download to inspect the regression comparison.

## Evidence boundaries

| Claim | Source | What remains open |
|---|---|---|
| Six decisions before and after practice with alternate orders, time and optional assistance | [Learning protocol](#chapter-phase-2) | Guide approval, voluntary participation, difficulty matching and false alarms. No reports were imported or uploaded. |
| 130 passing automated checks in the Phase 4 baseline at 795588c | [Progress log](../PROGRESS.md) | This is a historical snapshot. New test counts belong in the log. |
| 12 of 19 expected category labels identified across 30 familiar English passages | [Independent evaluation handoff](#chapter-phase-3) | Independent public passages and human annotation are pending. The dashboard downloads contain the three category methods. The six binary methods are documented separately. |
| Separate-line decimal preserved, but ₹1,249.50 omitted with a warning in three languages | [Currency diagnostic](#chapter-phase-1) | More fonts, low-quality images, physical devices and independent transcription checks. |
| Four widths, keyboard checks and selected contrast measurements | [Inclusion review](#chapter-phase-4) | [Manual checks](../guides/README.md#chapter-manual-checks), fluent review, screen readers and actual zoom. |

No participant data source is connected. Keep individual files off GitHub and the public site. Before changing the pending status, require guide-approved consent, review of anonymous aggregates, sample size, order, missing attempts and assistance. Report paired changes and false alarms together, including declines. Publish only approved results. Availability, exercise scores and software checks do not establish societal impact.

## Reproduce the checks

From the repository root use Node 24.17.0 with the locked packages. Run `npm test` and `npm run eval`. Set CHROME to the browser executable and run `node tests/evidence-e2e.js`. The browser check covers the offline file and cached installable app. Inspect real print output separately.

The regression downloads had an outdated engine fingerprint. After a policy or evaluator change, run `node tools/research.js` without arguments, then `node tools/offline.js` and `node tools/cache-version.js`. Rerun the tests before committing. Timing depends on the machine. Keep the paper snapshot and the frozen 30 passages unchanged.

The page uses web/app.js and web/styles.css. web/results.json and web/results.csv are public aggregate downloads. web/sw.js and the offline HTML are generated. tests/evidence.test.js checks the aggregate files, missing-data behaviour and the three sections. tests/evidence-e2e.js checks keyboard access, translations, mobile layout and offline behaviour. No extra dependency, account, server endpoint or telemetry was added.

For BMSIT Review II this demonstrates the engineering approach, implementation, reproducibility, validation limits, privacy, and a reusable learning resource. Keep the distinction between intended benefit and observed outcomes explicit in the viva.

---

<a id="chapter-policy-regression"></a>

# Policy regression · 17 December 2026

The 30 frozen examples are regression checks only. Precision is undefined (—) when there are no predictions. A false alarm is a predicted category absent from the reference labels.

| Category | Correct alerts | Misses | False alarms | Precision | Recall |
|---|---:|---:|---:|---:|---:|
| contact_access | 2 | 0 | 0 | 1.00 | 1.00 |
| harassment_recovery | 1 | 0 | 0 | 1.00 | 1.00 |
| data_sale | 0 | 1 | 0 | — | 0.00 |
| auto_debit | 2 | 0 | 0 | 1.00 | 1.00 |
| high_cost | 1 | 0 | 0 | 1.00 | 1.00 |
| non_refundable | 1 | 1 | 0 | 1.00 | 0.50 |
| data_sharing | 1 | 1 | 0 | 1.00 | 0.50 |
| sensitive_data | 0 | 1 | 0 | — | 0.00 |
| perpetual_license | 1 | 0 | 0 | 1.00 | 1.00 |
| unilateral_changes | 0 | 1 | 0 | — | 0.00 |
| cancellation_obstruction | 1 | 0 | 0 | 1.00 | 1.00 |
| arbitration_waiver | 1 | 0 | 0 | 1.00 | 1.00 |
| tracking_retention | 1 | 0 | 0 | 1.00 | 1.00 |
| liability_waiver | 0 | 1 | 0 | — | 0.00 |
| consent_override | 0 | 1 | 0 | — | 0.00 |

Micro precision 1.00, recall 0.63, F1 0.77. No measured change on the frozen set.

[Four new development excerpts](public-dev-2026-12-17.json) include source URLs and access dates. Source dates are not claimed. Keep all four providers out of test splits. The rule tests check explicit continuation and exceptions for prepaid or remaining service. Before editing, both continuation probes were missed and the prepaid exception triggered. These are engineering checks only. Human annotations remain empty. Independent providers and two labellers are needed to estimate generalization.

---

<a id="chapter-protocol"></a>

# Reproduction and independent evaluation

## What is already measured

Use Node 24.17.0 from the trustlens directory with the locked development dependencies. Run these commands in PowerShell.

    node --test tests/*.test.js
    node tests/eval.js fixtures/labelled-final.json --verbose
    node tools/independent.js regression
    node tools/checkout-audit.js
    $env:CHROME='C:\Program Files\Google\Chrome\Application\chrome.exe'
    node tests/web-e2e.js
    node tests/e2e.js

The current [paper](TrustLens.pdf) draws both tables from the [six-method regression snapshot](phase-3-regression.json). Compare binary passage counts with Table 1 and category counts with Table 2. Repeat the run from the same commit with unchanged source line endings. The automated academic check compares both tables and the method and dataset fingerprints.

The original results.csv, results.json and snapshot.cjs.txt are historical. Running node tools/research.js rewrites the web results and timings. To refresh intentionally, also rebuild the offline file and cache version. Timings depend on hardware and run order.

Text test unit = one distinct category per clause. Micro precision = TP/(TP+FP), recall = TP/(TP+FN), F1 = 2TP/(2TP+FP+FN). An undefined metric is null. A benign alert is one reference-negative passage with any prediction. Inspect categories[].per in phase-3-regression.json. The keyword matcher uses literal substrings. For example, a denial containing “sell” can trigger it. The regex baseline shares pattern definitions with the full engine, excluding custom functions and scoring. Neither baseline is a trained classifier. The regression set was previously inspected.

Interface unit = one checkbox state. Eight authored paid labels each appear preselected, unchecked and marked touched. Visibility is forced on in jsdom. Only the prechecked category is scored. checkout-before.json contains the initial audit. checkout.json is the rerun after adding written rupee price detection. All 24 states are development cases. Real-browser interaction tests are separate.

## Build the next dataset without participant recruitment

1. Freeze the research question, exclusion rules, engine and evaluator before collection. Archive their hashes and the collection date. Include public English policies for shopping, recurring services and loans, plus matched benign passages. Do not use private documents or browsing histories. Record unavailable pages and exclusions. A convenience sample cannot establish population prevalence.
2. The 13 short fragments in public-dev.json were collected for development from nine linked first-party pages. Some phrases omit context. They carry no human labels and imply no provider misconduct. Check the full public source before using any fragment for manual labelling. Use new providers for testing. Group related brands, shared terms and near-identical boilerplate manually before assigning splits. The automated checks cannot detect every alias or paraphrase.
3. Store the exact public URL, retrieval date, effective date if known, region, heading and a stable group identifier. Keep only the minimum text needed for interpretation and verify redistribution terms. The template in documents/research/public-clauses-template.csv is a collection aid. Keep a separate private copy for each reviewer with only their own label columns. Hide output predictions, adjudication and other reviewer labels.
4. Assign all relevant IDs from the codebook below. Use [] only for an explicitly reviewed benign passage. For insufficient context retrieve surrounding text or log an exclusion. A disclosed recurring payment qualifies even when fully legitimate. A manual bill alone does not establish automatic payment. A cancellation option alone does not establish obstruction. Distinguish a user-selected photo from bulk device access.
5. Preserve independent arrays a and b. Record agreed labels in l. Write a reason for every disagreement or override. Report exact agreement and per-category disagreement counts before reconciliation. Preserve both originals. Do not label on the reviewers’ behalf.
6. Use the [Phase 3 private workflow](#chapter-phase-3) for preparation, reconciliation and scoring. Keep the review packets and results in the private directory. The older three-method script writes under the repository and does not implement the six-method protocol.
7. Report counts by category, provider support, benign alerts, disagreements, exclusions and provider-level uncertainty. Inspect misses only after recording the frozen results. Any tuning moves that sample to development. Do not infer reader comprehension or savings from these metrics.

## Annotation guide

| ID | Evidence to look for |
|---|---|
| contact_access | Reading contacts, messages, logs or bulk device files |
| harassment_recovery | Collection pressure through threats or third-party contacts |
| data_sale | Personal data exchanged for value |
| auto_debit | Automatic withdrawal, renewal or repeating charge |
| high_cost | High stated costs or unclear extra charges. Define numerical criteria with reviewers before labelling |
| non_refundable | Payment cannot be recovered |
| data_sharing | Information passed to another entity |
| sensitive_data | Collection or transfer of sensitive personal material |
| perpetual_license | Permanent rights to uploaded work |
| unilateral_changes | Provider changes terms without a new agreement |
| cancellation_obstruction | Added barriers to leaving or cancellation |
| arbitration_waiver | Restricted dispute or court options |
| tracking_retention | Tracking or prolonged retention |
| liability_waiver | Broad exclusion of responsibility |
| consent_override | Consent inferred from continued use or silence |

A blank label or an unresolved disagreement is not a negative example. A flag is a reading cue. No legal finding is assigned.

## Independent evaluation handoff

Use the blank public-clauses-template.csv outside the repository. Assign whole providers to development or test before annotation. Exclude sources already represented in public-dev*.json, including billing examples and related subdomains. Review common ownership and aliases manually. The automated domain map covers known providers only.

Two independent human readers should each receive their own copy with no model outputs or other reader decisions. Record the source URL, access date, exact public wording, category IDs and rationale. Include benign lookalikes. An empty list means an explicit decision of no matching categories. A blank entry means unreviewed. Resolve disagreements with reasons before scoring.

Keep test data outside Git. Use the versioned private packets described in [Phase 3](#chapter-phase-3). The CSV is a planning aid. Do not send unseen clauses or labels to rule authors. No new human results are recorded here.

---

<a id="chapter-public-receipts"></a>

# Public receipt OCR • development check

The goal is to recover legible amounts when a receipt has shadows, broken print or very little ordinary prose. The test uses the bundled English model in offline Chrome. No image is sent to an OCR service. The model itself is unchanged.

## Sources and reproduction

Download the two public Asprise examples [SG-01.jpg](https://asprise.com/ocr/api/img/demo/SG-01.jpg) and [SG-20.jpg](https://asprise.com/ocr/api/img/demo/SG-20.jpg) and four [Azure sample receipts](https://github.com/Azure-Samples/document-intelligence-code-samples/tree/66364dd9562934d5a55cfdc629336a691c60a219/Data/receipt) named in the table below. Keep original filenames in a local directory outside Git. SG-01 and SG-20 had SHA-256 prefixes ab53fa56b0a98b85 and c79615ed8f7d4bb1. The repository contains no copies of these public examples.

Set CHROME to the Chrome executable. Run `node tools/ocr-public.js <directory>` from the project root. To repeat the baseline, use the same probe with the standalone HTML from 476e4c3 in a separate checkout. The probe uses the existing browser automation package and never downloads the samples. Run one browser job at a time. Contention can cause a timeout. A refused read has zero recovered amounts.

## What counts

Compare distinct printed decimal values per image with the editable draft before user correction. Match only exact decimal strings. Decimal point and trailing zeros matter. The reference list is a manual reading of visible prices, tax, discounts, payments, rates and balances. It excludes dates, phone numbers and identifiers. Repeated amounts count once within each image. The comparison ignores signs, currency symbols, line association and which receipt an amount belongs to. The second photo contains two receipts. A correct number in the wrong row can therefore score. These development examples informed the changes. They are neither a blinded benchmark nor evidence of general accuracy.

| Image | Baseline matches | Updated matches |
|---|---:|---:|
| SG-01.jpg | 0/6 | 1/6 |
| SG-20.jpg | 2/9 | 2/9 |
| contoso-receipt.png | 0/5 | 3/5 |
| receipt-app-like.png | 9/9 | 9/9 |
| receipt-hotel.png | 3/7 | 0/7 during contention, 3/7 alone |
| receipt-invoice-like.png | 6/6 | 6/6 |

The first full run recovered 21 of 42 distinct values versus 20 before. The hotel image hit the 60-second limit during a concurrent test run. An isolated retry took 31.2 seconds and recovered three values, bringing the comparison with that retry to 24/42. The shadowed photo recovered 999.00, 99.99 and 104.40. Its subtotal and final total were still withheld. The café image retained only 0.35. Its printed 2.95 was read differently at two resolutions. Do not infer the amount. No unmatched two-decimal values appeared in the updated probe. This does not rule out other errors, including missing decimal points.

The English receipt path uses an extra reading at source scale or estimates the paper brightness in a worker. It preserves the original for inspection. Two readings may disagree about an item while agreeing on a single identical currency token. The draft can retain that token alone while the disputed line remains flagged. Compare the draft against the image before checking. Crop multiple receipts separately. No physical Android, native-language receipt or field validation was performed for this change.

## Optional perspective correction

Select an image and wait for the first reading. When the reader finds a light sheet on a contrasting background it offers **Straighten and read**. For side-by-side sheets choose **Read left sheet** or **Read right sheet**. Compare the draft with the original image before confirming. Use **Compare with original draft** to check a new reading without switching away. When a sheet fails, the editor restores the original text with a warning. **Restore original draft** recovers the first reading and any edits made before straightening. Save subsequent edits before switching sheets. Manual crop remains available.

The pixel worker finds light, low-colour connected regions in a preview up to 360 pixels on its longer edge, fits four edges and resamples the selected quadrilateral with a projective mapping. It considers at most two documents. The first OCR pass stays unchanged. Weak borders, coloured paper, clipped edges, strong shadows, stacked pages and curved documents can fail. The controls are experimental. Hindi and Kannada UI text awaits native review.

In offline desktop Chrome at 360 CSS pixels, SG-01 gave 0.35 on the original and 2.95, 10.00 and 4.65 after correction (one versus three of six). The corrected draft still missed the total. SG-20 gave 90.90 and 26.27 originally. Both sheets were detected. The corrected left image gave no draft and the right gave only 26.27 (one versus two of nine distinct values across both sheets). These are development photos used to adjust the method. Neither result supports replacing the original automatically. The browser check verified restoration and fresh confirmation. Cancellation of an edited draft was checked separately with a mocked reader.

To repeat after setting CHROME and downloading the samples as described above, use PowerShell in the project root.

```powershell
$env:TL_STRAIGHTEN = '1'
node tools/ocr-public.js data/paper SG-01.jpg SG-20.jpg
```

Per-sheet counts use the full image reference list. Never add repeated values across sheets. A failed read that displays the original draft counts as zero new matches. The updated reader was installed on a Samsung SM-M356B and the APK hash was verified. The results above are from offline desktop Chrome. On the Samsung test build before the warning scroll adjustment, SG-01 went from zero to two of six reference amounts (2.95 and 10.00). SG-20 initially included 26.27 and 90.90. The right sheet retry lost all decimal amounts. The safeguard restored the original draft. This protects the transcription but adds no new matches. Two examples cannot establish an overall accuracy gain.

## Price agreement follow-up (ba93122)

Offline desktop Chrome full-image results using the same probe and distinct decimal metric above. SG-01 improved from 1 to 2 of 6 and Contoso from 3 to 4 of 5. SG-20 matched 2/9, app 9/9, hotel 3/7 and invoice 6/6. Total 26/42, zero unmatched distinct decimal strings. These development results do not verify item assignment, signs, currencies or unseen images.

On Samsung SM-M356B, SG-01 improved from 0 to 1/6 before correction and 2 to 3/6 after correction (2.95, 2.40, 10.00). The total 5.35 was still missing. SG-20 remained at 2/9. The right retry lost all decimals and displayed the warning, retaining both amounts with confirmation unchecked. Partial loss was exercised with a simulated retry only. No comparison can catch a price absent from both drafts.

---

<a id="chapter-seven-phase-audit"></a>

# TrustLens • Seven-phase audit

Reviewed the cumulative Phase 7 branch at `4af7582`. Tested fixes through `a8eef33` on `audit/seven-phases`. This record covers the repository and local Chrome behaviour. No deployment, participant study or independent validation took place.

## Findings and evidence

| Phase | Reproduced issue and correction | Regression evidence |
| --- | --- | --- |
| 1 · Mobile reliability | A screenshot with dropped lines could headline a negative result. An incomplete read now has an explicit heading when there is no rule finding. | 098d19a · partial read, retained warning and reset tests. Offline file and cache refreshed. |
| 2 · Learning | Choosing Kannada navigation caused English assessment questions to use a Kannada voice. Speech now follows the activity language and separates choices. | cba5e37 · simulated voices plus Chrome keyboard flow for both orders. |
| 3 · Independent evaluation | A submitted development host could reappear under a different name on its child domain. Parent and child domains are excluded across splits. | 85f432d · overlap and distinct-host controls. Method hash refreshed. Existing comparison counts unchanged. |
| 4 · Inclusion | A zero interest rate suppressed a separate payable fee in Hindi and Kannada. The zero-fee test now excludes the recognised interest expression. | e5e89dd · authored development checks include actual zero fees. Native review pending. |
| 5 · Evidence | Missing category data broke rendering. An incomplete model table could look complete. The page now preserves learning guidance and indicates unavailable comparisons. | bcd5aa1 · missing category and missing model fixtures. |
| 6 · Academic readiness | Earlier documentation pointed at a superseded paper snapshot and workflow. [Reproduction](#chapter-protocol) and [Review II](#chapter-review-ii) now distinguish the current evidence. | fc398ba · both LaTeX tables checked against the [snapshot](phase-3-regression.json), which matched a local rerun. |
| 7 · Human validation | A manually marked complete row could allow blank scores into arithmetic. The [worksheet](study/README.md#chapter-analysis) validates order, status and core values before deriving changes. | a8eef33 · structural checks only. No filled slips, simulated participants or spreadsheet execution. |

## Verification

- Node.js 24.17.0. `npm test` passed 145 tests with zero failures and zero skips. The Phase 7 handoff recorded 138 tests. Seven audit regressions were added after reproducing the gaps.
- `npm run eval` on 30 familiar English passages returned category micro precision 1.00, recall 0.63 and F1 0.77. Twelve correct labels, seven misses and zero false alarms. The fixtures were unchanged. No inference about unseen providers or financial outcomes follows.
- All ten Chrome scripts exited successfully. These cover cache upgrades, disconnection, extension behaviour, evidence, inclusion, learning, OCR, share bridge, startup and web flows. Run the following from the repository root in PowerShell with Chrome installed.

```powershell
$env:CHROME = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
foreach ($file in Get-ChildItem tests/*e2e.js) {
  node $file.FullName
  if ($LASTEXITCODE) { throw $file.Name }
}
```

- All 81 tracked JS and JSON files passed syntax parsing. The offline HTML matched the builder output and the active worker digest matched the asset set. No dependency, extension permission, reporting configuration or binary package changes were needed.

## Before any release or study

1. Verify actual zoom, keyboard focus, screen-reader announcements, offline voice quality and Android sharing on physical devices. A browser bridge test cannot verify the installed APK.
2. Arrange native review of Hindi and Kannada words and actions. OCR can withhold or misread amounts. Compare every digit with the original.
3. Use the [private evaluation protocol](#chapter-phase-3) for new sources. Confirm provider ownership manually across aliases and sibling domains. Refreeze any reviewer packets prepared under a different method hash.
4. Obtain guide approval for the [study](study/README.md#chapter-readme), complete contacts and retention terms, verify accessible returns and check the worksheet in the chosen spreadsheet software before collecting data.
5. Confirm authorship, team contributions and institutional submission checks. The project agreement requires a separate model review and human approval before merging. Keep production and local installation packages separate from this audit branch.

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

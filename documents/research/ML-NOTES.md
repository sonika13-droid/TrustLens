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

The combined approach identified five more positive passages than the rules alone and flagged four additional benign passages. Its precision was 17/21, with recall 17/18. The decision to display a separate review hint reflects this trade-off. A future evaluation must freeze both classifiers, separate providers, retain benign counterexamples and use independent review. Consult [the collection protocol](PROTOCOL.md). The current held-out runner in tools/research.js covers the original rule comparison only. A new held-out ML run has not been conducted.

## OCR and accessibility checks

Pinned npm packages are tesseract.js 6.0.1, tesseract.js-core 6.0.0 and @tesseract.js-data/{eng,hin,kan} 1.0.0. tools/bundle-ocr.js embeds the runtime, worker, non-SIMD LSTM WebAssembly core, compressed English, Hindi and Kannada models and attribution. The worker serves its language data from memory. Unrecognised requests are blocked. The reader drops lines with nonfinite or below-75 mean word confidence and rejects too little text, unreadable files and unsupported sizes. This is a heuristic rejection threshold, not a calibrated guarantee. Errors in a single amount can pass. User review is required before analysis.

The browser test uses clean and mixed-script canvas samples, an empty image, a deterministic noise pattern and Chrome PNG screenshots of fictional Hindi and Kannada checkouts at 390 CSS pixels wide. It checks the full monthly payment phrase, including 249, offline in the standalone file and cached PWA. On a separate Kannada canvas sample the model read ನಿಮ್ಮ as ವಿಮ್ಮ. Always compare the extracted wording with the original. It checks editing, clearing previous findings, offline operation and refusal text. These cases do not constitute an OCR accuracy benchmark. Text-to-speech unit tests use simulated voices. Native pronunciation, real screen-reader use, physical phone installation and comprehension require human checks.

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

The binary task asks whether any warning applies. There are 18 positive and 12 benign passages. A wrong topic on a positive passage can still count as a binary hit. The combined method found five more positives than the rules and raised four additional false alarms. This does not establish that switching methods would help users. A model abstention adds no alert and is counted separately. The combined method retains rule alerts. See [training details](ML-NOTES.md).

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

Use contact_access for address book or messaging access, sensitive_data for sensitive material, data_sale for exchange for value, data_sharing for other third-party transfer, tracking_retention for tracking or prolonged storage and consent_override for inferred permission. Do not double-count a sale as ordinary sharing. Label multiple distinct effects only when independently supported. Follow the [full annotation guide](PROTOCOL.md) for other categories. A benign row has no concern across all 15 labels. Record ambiguity for adjudication. The comparison is educational and does not determine legality or provider quality.

## Review II evidence

Engineering and validation evidence includes source checks, two-reader workflow, method fingerprints, frozen regression results and tests. Ethics evidence includes local-only processing and withholding raw material. Documentation includes this protocol and [the learning check](PHASE-2.md). The matched sample cannot estimate population prevalence. Independent review, practical comprehension, physical devices and participant benefit remain unverified.

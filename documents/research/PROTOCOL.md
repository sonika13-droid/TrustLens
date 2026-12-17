# Reproduction and independent evaluation

## What is already measured

Use Node 24.17.0 from the trustlens directory with the locked development dependencies. Run these commands in PowerShell.

    node --test tests/*.test.js
    node tests/eval.js fixtures/labelled-final.json --verbose
    node tools/research.js
    node tools/checkout-audit.js
    $env:CHROME='C:\Program Files\Google\Chrome\Application\chrome.exe'
    node tests/web-e2e.js
    node tests/e2e.js

Table 1 uses documents/research/results.csv and documents/research/results.json. The original evaluator text is archived as snapshot.cjs.txt. The live evaluator also checks the review workflow. Re-running it updates web/results.csv and web/results.json, leaving the paper snapshot alone. Timings vary between runs. The SHA-256 data digest uses the UTF-8 JSON.stringify representation of the parsed array in row order. Engine and script hashes use their UTF-8 source. Do not interpret the fixed run order as a rigorous speed ranking.

Text test unit = one distinct category per clause. Micro precision = TP/(TP+FP), recall = TP/(TP+FN), F1 = 2TP/(2TP+FP+FN). An undefined metric is null. A benign alert is one reference-negative passage with any prediction. Inspect the per-category counts in results.json. The keyword matcher uses literal substrings. For example, a denial containing “sell” can trigger it. The regex baseline shares pattern definitions with the full engine, excluding custom functions and scoring. Neither baseline is a trained classifier. The regression set was previously inspected.

Interface unit = one checkbox state. Eight authored paid labels each appear preselected, unchecked and marked touched. Visibility is forced on in jsdom. Only the prechecked category is scored. checkout-before.json contains the initial audit. checkout.json is the rerun after adding written rupee price detection. All 24 states are development cases. Real-browser interaction tests are separate.

## Build the next dataset without participant recruitment

1. Freeze the research question, exclusion rules, engine and evaluator before collection. Archive their hashes and the collection date. Include public English policies for shopping, recurring services and loans, plus matched benign passages. Do not use private documents or browsing histories. Record unavailable pages and exclusions. A convenience sample cannot establish population prevalence.
2. The 13 short fragments in public-dev.json were collected for development from nine linked first-party pages. Some phrases omit context. They carry no human labels and imply no provider misconduct. Check the full public source before using any fragment for manual labelling. Use new providers for testing. Group related brands, shared terms and near-identical boilerplate manually before assigning splits. The automated checks cannot detect every alias or paraphrase.
3. Store the exact public URL, retrieval date, effective date if known, region, heading and a stable group identifier. Keep only the minimum text needed for interpretation and verify redistribution terms. The template in documents/research/public-clauses-template.csv is a collection aid. Keep a separate private copy for each reviewer with only their own label columns. Hide output predictions, adjudication and other reviewer labels.
4. Assign all relevant IDs from the codebook below. Use [] only for an explicitly reviewed benign passage. For insufficient context retrieve surrounding text or log an exclusion. A disclosed recurring payment qualifies even when fully legitimate. A manual bill alone does not establish automatic payment. A cancellation option alone does not establish obstruction. Distinguish a user-selected photo from bulk device access.
5. Preserve independent arrays a and b. Record agreed labels in l. Write a reason for every disagreement or override. Report exact agreement and per-category disagreement counts before reconciliation. Preserve both originals. Do not label on the reviewers’ behalf.
6. Merge into a JSON array like public-dev.json with provider, split (dev or test), t, url, date and arrays a, b, l. Include reason for adjudication. Run **node tools/research.js path/to/reviewed.json**. This writes documents/research/held-out.json and documents/research/held-out.csv locally. It rejects missing reviews, repeated examples, known development provider names and exact host overlap. Keep these outputs separate from the website. Reviewer independence and source quality still require human verification.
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

Keep test data outside Git. Convert the reviewed records to a local JSON array using provider, split, url, date, t, a, b, l and reason as in tools/research.js. Use arrays of category IDs for a, b and l. Run node tools/research.js followed by the local JSON path. Review the aggregate held-out reports before sharing. Do not send unseen clauses or labels to rule authors. No new human results are recorded here.

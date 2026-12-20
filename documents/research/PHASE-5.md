# Phase 5 • Evidence for Review II

Open [the standalone app](TrustLens-offline.html) and select **Evidence**. The same page is available at `#research` on a local build. Use the branch copy for demonstration. Production, previously built ZIPs and the APK have not been updated for this phase.

## A two-minute demonstration

1. **Educational evidence.** Ask whether a first-time shopper can recognise an unwanted charge independently after practising. Expand **How learning is measured**. Explain that both a correct choice and a correct reason are required. A refusal on the harmless purchase counts as a false alarm. **Awaiting participant evaluation.** The local report describes one exercise. It cannot establish sustained behaviour change or financial benefit.
2. **Inclusion evidence.** Show the three interface languages. Explain that the scored scenarios are English. The regional checker covers three topics experimentally. Point out that using speech depends on an installed local voice. Demonstrate larger text. Physical phone use and comprehension remain open questions.
3. **Engineering evidence.** Show the incomplete screenshot example and expand **What can I check when the tool misses something?** Pick the refund item. Ask what the shopper could check before paying. Compare passage-level results with individual category counts. One passage can have multiple labels. Use the CSV or JSON download to inspect the regression comparison.

## Evidence boundaries

| Claim | Source | What remains open |
|---|---|---|
| Six decisions before and after practice with alternate orders, time and optional assistance | [Learning protocol](PHASE-2.md) | Guide approval, voluntary participation, difficulty matching and false alarms. No reports were imported or uploaded. |
| 130 passing automated checks in the Phase 4 baseline at 795588c | [Progress log](../PROGRESS.md) | This is a historical snapshot. New test counts belong in the log. |
| 12 of 19 expected category labels identified across 30 familiar English passages | [Independent evaluation handoff](PHASE-3.md) | Independent public passages and human annotation are pending. The dashboard downloads contain the three category methods. The six binary methods are documented separately. |
| Separate-line decimal preserved, but ₹1,249.50 omitted with a warning in three languages | [Currency diagnostic](PHASE-1.md) | More fonts, low-quality images, physical devices and independent transcription checks. |
| Four widths, keyboard checks and selected contrast measurements | [Inclusion review](PHASE-4.md) | [Manual checks](../guides/MANUAL-CHECKS.md), fluent review, screen readers and actual zoom. |

No participant data source is connected. Keep individual files off GitHub and the public site. Before changing the pending status, require guide-approved consent, review of anonymous aggregates, sample size, order, missing attempts and assistance. Report paired changes and false alarms together, including declines. Publish only approved results. Availability, exercise scores and software checks do not establish societal impact.

## Reproduce the checks

From the repository root use Node 24.17.0 with the locked packages. Run `npm test` and `npm run eval`. Set CHROME to the browser executable and run `node tests/evidence-e2e.js`. The browser check covers the offline file and cached installable app. Inspect real print output separately.

The regression downloads had an outdated engine fingerprint. After a policy or evaluator change, run `node tools/research.js` without arguments, then `node tools/offline.js` and `node tools/cache-version.js`. Rerun the tests before committing. Timing depends on the machine. Keep the paper snapshot and the frozen 30 passages unchanged.

The page uses web/app.js and web/styles.css. web/results.json and web/results.csv are public aggregate downloads. web/sw.js and the offline HTML are generated. tests/evidence.test.js checks the aggregate files, missing-data behaviour and the three sections. tests/evidence-e2e.js checks keyboard access, translations, mobile layout and offline behaviour. No extra dependency, account, server endpoint or telemetry was added.

For BMSIT Review II this demonstrates the engineering approach, implementation, reproducibility, validation limits, privacy, and a reusable learning resource. Keep the distinction between intended benefit and observed outcomes explicit in the viva.

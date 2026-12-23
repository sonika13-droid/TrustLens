# TrustLens | Project documents

[TrustLens 1.3 downloads, checksums and test limits](guides/README.md#chapter-releases) · [Ten public pages tested](guides/README.md#chapter-public-pages) · [Android browser setup](guides/README.md#chapter-android-extension)

[Five intended SDG contributions and optional pilot measures](guides/README.md#chapter-sdg)

## Start here for Review II

**Opening question** — “Would you pay ₹578 for a ₹499 item?” Ask a judge to find the extra charge before explaining the tool.

1. Open the [basket](https://trustlens-taupe.vercel.app/practice/basket.html) with TrustLens enabled. Show the preselected option, dismiss the warning and remove the ₹79 extra. The total should return to ₹499.
2. Open the [trial](https://trustlens-taupe.vercel.app/practice/trial.html). Ask when the ₹249 monthly payment starts and how to cancel. Open View details and compare the warning with the original wording.
3. Show the [offline app](research/TrustLens-offline.html) or the installed APK. Use the public JustFab example linked in the [phone checks](research/README.md#chapter-android-shopping-checks). Compare $29.95 and 00:59:48 with the original before confirming and tapping Analyse text. Ask why a countdown should prompt a pause.
4. Close with an unaided decision. Ask the judge to explain what to check at the next checkout. This is a demonstration. Do not record it as participant evidence.

**What the evidence supports** — Both live warnings appeared on Samsung Edge Canary with extension 1.3.1. The APK gave the expected warning on five selected screenshots. The separate 30-example policy regression measured precision 1.00 and recall 0.63. Missed clauses remain possible. [Phone results and limits](research/README.md#shopping-decimal-retest)

**Societal goal** — SDG 12.8 guides the focus on informed choices. The proposed self-guided study compares unaided decisions before and after practice, including harmless choices to track false alarms. Learning gains and equal access across languages remain unmeasured.

[Seven-minute rehearsal, rubric checklist and viva preparation](guides/README.md#chapter-review-ii-walkthrough)

[Printable forms, consent sheets, checklists and Excel templates](Study-Kit/README.md)

[Phase 7 self-guided study kit](research/study/README.md#chapter-readme) · Awaiting guide approval. Blank materials only.

[Phase 6 research draft](research/TrustLens.pdf) and [project overview with Chrome captures](../README.md)

Before submission, confirm the authors, team contributions, guide and required format. The [college diary](college/BMSIT-Project-Diary.docx) requires Turnitin checks below 15% for the report and paper. No similarity result is recorded here.

[Phase 5 evidence page and two-minute demonstration](research/README.md#chapter-phase-5)

[Phase 4 language coverage and targeted WCAG audit](research/README.md#chapter-phase-4)

[Phase 3 independent evaluation and six-method results](research/README.md#chapter-phase-3) · [Phase 2 learning check](research/README.md#chapter-phase-2)

[Accessible edition guide](guides/README.md#chapter-accessible-edition) · [Machine learning and OCR supplement](research/README.md#chapter-ml-notes)

[Self-guided money and dark pattern simulators](guides/README.md#chapter-simulators) · Includes example calculations and a self-guided demonstration.

1. [Review II evidence map and four-minute demonstration](research/README.md#chapter-review-ii)
2. [Offline practice and policy checker](research/TrustLens-offline.html) · Open in a browser after extracting the folder.
3. [Printable decision cards](research/Decision-cards.pdf) · Hindi and Kannada are drafts.
4. [Research paper draft](research/TrustLens.pdf) and [editable LaTeX source](research/TrustLens.tex)
5. [College project diary and marking rubric](college/BMSIT-Project-Diary.docx) · Copy of the supplied template.

## Research and evidence

- [Reproduction and validation protocol](research/README.md#chapter-protocol) · Run commands from the trustlens project root with the source code present.
- [Current paper tables and hashes](research/phase-3-regression.json) and [reproduction procedure](research/README.md#chapter-phase-3). The [earlier CSV](research/results.csv) and [original counts](research/results.json) preserve the earlier three-method snapshot.
- [Original evaluator snapshot](research/snapshot.cjs.txt) · Preserved verbatim for reproducibility. Its old paths refer to the original layout.
- [Checkout audit before](research/checkout-before.json) and [after](research/checkout.json).
- [Public development fragments](research/public-dev.json) and [blank annotation template](research/public-clauses-template.csv).
- [Policy error analysis](guides/README.md#chapter-policy-regression) and [manual checks](guides/README.md#chapter-manual-checks).

## Project records

[Phase 1 integration guide](guides/README.md#chapter-phase-1-integration) · [Setup and testing](SETUP.md) · [Android Chromium extension](guides/README.md#chapter-android-extension) · [Progress](PROGRESS.md) · [SDG framing](guides/README.md#chapter-sdg) · [Privacy and ethics](guides/README.md#chapter-privacy-and-ethics)

## Historical material

[Historical engineering results](archive/SOCIETAL-REVIEW.md)

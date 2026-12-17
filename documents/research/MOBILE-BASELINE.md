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

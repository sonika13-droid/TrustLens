# Phase 2 • Can I recognise an unwanted charge on my own?

## Try the learning check

Open [the offline app](TrustLens-offline.html#literacy) or choose **Practise → Compare my skills before and after practice**. The quick quiz still works separately. The two scored rounds are in English. The middle practice uses the existing interface language. Select that language before starting. The Hindi and Kannada drafts await native review.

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

Pending checks include physical Android downloads, TalkBack, comprehension, equal difficulty, translation review and familiarisation effects. One harmless item per round is a limited false-alarm measure. A short paired exercise cannot establish long-term learning or financial savings. Keep the older three-question workshop protocol separate. Seek guide approval before research recruitment.

For BMSIT Review II, demonstrate engineering and implementation through the offline workflow, validation through reproducible scoring, ethics through optional local-only export, and documentation through this protocol. The societal goal is independent decision-making. **Awaiting participant evaluation.**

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

Run `npm test`, `npm run eval` and, with CHROME set, `node tests/inclusion-e2e.js`. See [manual checks](../guides/MANUAL-CHECKS.md) for remaining device work. Record errors and unsuccessful attempts as well as successes.

For Review II, use the before/after contrast measurements for engineering validation, the editable offline checker for implementation and the explicit scope limits for ethics. Inclusion remains an intended contribution. Human comprehension, participation and prevented losses are unmeasured.

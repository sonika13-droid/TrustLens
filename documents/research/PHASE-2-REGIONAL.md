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

No completed human packets were available. Follow the [independent protocol](PHASE-3.md) and run `node tools/policy-comparison.js PRIVATE_FOLDER` on the reviewed sources, a, b and final JSON packets outside the repository. The script reuses the existing reconciliation and eligibility checks. A custodian must separately verify reviewer independence and lock both engine hashes before collecting outcomes. No participant or societal impact is claimed.

# TrustLens five public shopping checks

These five historical screenshots come from a published shopping-site study. They document past interfaces. The results below describe wording in those images and make no claim about current sites or intent.

[Source study](https://webtransparency.cs.princeton.edu/dark-patterns/) · Mathur et al., Dark Patterns at Scale (CSCW 2019)

Samsung SM-M356B · English OCR · Share image to TrustLens. Compare the draft with the image, tick the review box and tap Analyse text. Count a match only when the expected warning appears. Do not enter payment information.

Samsung retest with OCR commit 8eb4fd3 and the incomplete-image notice visible. The later regional label change is outside this English retest. APK SHA-256 `93790166eb1d78b9b8c4e5ea582f5d13bd38967fc9d87cd2e280f455324246bf`. The links open original study PNGs. Save the PNG itself rather than capturing this report.

| Historical screen | Expected cue | Observed after Analyse text | Reading notes |
|---|---|---|---|
| [Fashion Nova](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/hd-1.png) | Stock claim | Stock claim — Pause and compare prices. | Read “in high demand” and 09:43. First word of the sentence was garbled. |
| [Orthofeet](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/ls-2.png) | Stock claim | Stock claim — Pause and compare prices. | Recovered $119.95 with the limited-quantity wording. The earlier draft omitted the price. |
| [Leesa](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/urgency-2.png) | Time pressure | Time pressure — Pause and compare prices. | Recovered the four boxed digits 2 9 5 5. No separator or time unit was inferred. |
| [JustFab](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/urgency-1.png) | Time pressure | Time pressure — Pause and compare prices. | Recovered 00:59:48. The $29.95 price remained absent. Desktop OCR passes disagreed about its decimal point. |
| [1-800-Flowers](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/o2.png) | Recurring charge | Recurring charge — check when payments stop. | Read “automatically renewed annually”. This is a billing alert, not a cancellation warning. |

## What changed

Earlier version 50999dc missed the Orthofeet price and both countdowns. It also kept the Passport draft after a second share of the Fashion Nova image. In the retest, Android received the second image about 0.4 seconds after the first and displayed the Fashion Nova draft. The switch fix also passed reverse-order and three-image checks on the first corrected APK. All five expected warnings appeared after comparing and confirming unedited drafts. This is a selected demonstration. Other prices, especially when decimal points disagree, can still be missing.

These examples were selected for demonstration and informed development. They cannot estimate accuracy or consumer impact. An image cannot verify a deadline, an inventory count or whether cancellation actually works. Check the original before acting.

- **Fashion Nova** — The cart says items are in high demand. A screenshot cannot establish how many are available.
- **Orthofeet** — The product page urges shoppers to hurry without giving a stock count.
- **Leesa** — A discount popup asks for an email alongside a countdown. The study reported that the offer persisted after expiry.
- **JustFab** — The offer shows a countdown. The researchers reported that the offer was still available when the timer ran out.
- **1-800-Flowers** — The Passport terms state that paid membership renews annually and describe cancellation by email. An exception applies to some promotions. The warning covers billing, not the difficulty of cancelling.

## Earlier observations

Test build 50999dc. APK SHA-256 `d250bf5a21c4a572e2288c516e6d0602ae77054028853c7f911a49d8f617c67e`. The links open original study PNGs. Save the PNG itself rather than capturing this report.

| Historical screen | Expected cue | Observed after Analyse text | Reading notes |
|---|---|---|---|
| [Fashion Nova](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/hd-1.png) | Stock claim | Stock claim — Pause and compare prices. | Read “in high demand” and 09:43. First word of the sentence was garbled. |
| [Orthofeet](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/ls-2.png) | Stock claim | Stock claim — Pause and compare prices. | Read “Hurry, limited quantities left!” The displayed product price was missing from the draft. |
| [Leesa](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/urgency-2.png) | Time pressure | Time pressure — Pause and compare prices. | Read the expiry and limited-time wording. The timer digits were missing. |
| [JustFab](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/urgency-1.png) | Time pressure | Time pressure — Pause and compare prices. | Read “OFFER ENDS IN”. The countdown was not preserved as a clock value. |
| [1-800-Flowers](https://webtransparency.cs.princeton.edu/dark-patterns/assets/images/o2.png) | Recurring charge | Recurring charge — check when payments stop. | Read “automatically renewed annually”. This is a billing alert, not a cancellation warning. |

The earlier build 72f7172 showed “Screenshot incomplete” for Fashion Nova despite reading the demand wording. It already flagged annual renewal in the Passport terms. Build 50999dc adds urgency and scarcity cues in English shopping text. The other three examples had no earlier phone baseline. During rapid sharing the previous draft appeared twice. Those attempts were discarded. Match the preview and wording to the new image before confirming. All five PNGs matched the source files byte for byte on the phone. Each reported result used the unedited OCR draft after comparison and confirmation. Five of five triggered the expected warning.

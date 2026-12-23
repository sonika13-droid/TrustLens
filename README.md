# TrustLens

[Open TrustLens](https://trustlens-taupe.vercel.app/) · [Review II demo and evidence](documents/README.md#start-here-for-review-ii) · [Samsung test results](documents/research/README.md#shopping-decimal-retest)

Practice checkouts · [Extra in the basket](https://trustlens-taupe.vercel.app/practice/basket.html) · [Trial renewal](https://trustlens-taupe.vercel.app/practice/trial.html)

**Can a first-time shopper recognise an unwanted charge on their own after practising?** TrustLens is a self-guided consumer literacy project for first-time online shoppers, borrowers and people using a shared phone. A preselected extra can raise the total before someone notices. A small monthly fee can continue after a trial. The goal is to teach people to check the total, renewal date and exit terms, including when the tool misses a warning.

[Project documents](documents/README.md) · [Setup](documents/SETUP.md) · [Research draft](documents/research/TrustLens.pdf) · [Offline app](documents/research/TrustLens-offline.html)

[Open TrustLens](https://trustlens-taupe.vercel.app/#check) · [TrustLens 1.3 · APK and three ZIPs](https://github.com/sonika13-droid/TrustLens/releases/tag/v1.3.0) · [Experimental Edge CRX](https://github.com/sonika13-droid/TrustLens/releases/tag/android-extension-v1.3.0-alpha.1) · [Release evidence](documents/guides/README.md#chapter-releases)

For speech on the website, select English, हिन्दी or ಕನ್ನಡ. Open **Aa · Accessibility** to check which local voices the browser offers. Choose **Read aloud** beside the result. If a language is missing, install its offline voice on the device and reopen the browser. The Android test app can also use the phone’s native speech engine. TrustLens does not send text to a cloud speech service.

## Try a fictional purchase

Download the offline HTML file from this branch using **Download raw file**. Open the saved file in Chrome, switch off networking and select **Spot tricks**. The ₹600 bag costs ₹690 with a preselected rain cover. Remove it, check the new total and submit the practice order. No money changes hands.

| Spot tricks | Practise |
| --- | --- |
| ![A selected ₹90 rain cover increases the bag total to ₹690](documents/research/screens/traps.png) | ![A fictional gift wrap decision asks for an action and a reason](documents/research/screens/literacy.png) |

These Chrome captures use a 412 CSS-pixel viewport in offline mode. The two screens illustrate different activities. For a scored comparison, start **Practise → Compare my skills before and after practice** before viewing worked examples.

- **Money** makes the cumulative cost of recurring payments visible. The examples illustrate possible spending, with no estimate of actual savings.
- **Practise** offers an unaided round, feedback during practice and a second round with different examples. One point requires both a correct action and a correct explanation. A harmless choice tests unnecessary refusal.
- **Check text or image** accepts public or fictional terms. Try “Your music plan is billed monthly until you cancel.” Check extracted text against the original before analysis.
- **Evidence** separates engineering tests from unmeasured learning outcomes.

![The checker highlights billed monthly and explains repeated charges](documents/research/screens/check.png)

## System architecture and method

```mermaid
flowchart TD
  Page[Browser page] --> Gate{Combined local signals?}
  Gate -->|No| Skip[Not checked]
  Gate -->|Yes| DOM[Controls and linked terms]
  Manual[Manual scan] --> DOM
  DOM --> Rules[Local rules]
  Paste[Pasted text] --> Rules
  Image[Screenshot] --> OCR[Local OCR and user review] --> Rules
  Rules --> Explain[Matched words, consequence and action]
  Cases[Fictional decisions] --> Practice[Feedback and fresh decisions] --> Score[Local learning report]
```

The Chrome extension looks for combinations of transaction wording, controls and consent signals. It rechecks changing pages. Review the warning card, pause before a risky action, or change the per-site scan setting. Linked terms can require a network request to the source. PDF checks are limited to 3 MiB and ten pages. Unreadable documents remain unavailable.

English policy rules score contextual matches across 15 categories. They keep up to two findings per segment. The experimental Hindi and Kannada web rules cover recurring payments, fees and cancellation. Local OCR supports all three languages. The scored rounds are English. Hindi and Kannada explanations await native review. Read-aloud depends on installed local voices.

## Run from source

Use Node.js 24 (tested with 24.17.0). From the repository root, install locked packages and start the local server.

```sh
npm ci --ignore-scripts
node server/server.js
```

Open [localhost on port 8787](http://localhost:8787). For the extension open `chrome://extensions`, enable Developer mode, choose **Load unpacked** and select the folder containing `manifest.json`. Page access enables automatic checks on supported sites. Use a separate test profile with fictional pages. The standalone HTML works without the server or extension.

## Evaluation and limitations

Run in a second terminal.

```sh
npm test
npm run eval
node tools/independent.js regression
```

| Previously inspected regression set | Result | Interpretation |
| --- | --- | --- |
| Category matches across 30 passages | 12 correct, 0 false alarms, 7 missed | Micro precision 100%, recall 63.2%, F1 77.4% |
| Any warning per passage | 12 of 18 positives, 0 of 12 benign flagged | Six risky passages missed |
| [Checkout fixtures](documents/research/checkout.json) | 8 of 8 preselected extras, 0 of 16 controls flagged | Simulated controls with assumed visibility |

A passage can carry multiple labels. The [comparison](documents/research/README.md#chapter-phase-3) reuses familiar examples. No external holdout or participant outcomes are established. OCR can lose amounts. Silence cannot rule out a fee. Always check fees, renewal and cancellation yourself.

## Privacy, ethics and intended contribution

Use fictional examples. Keep account details, financial documents, private screenshots and phone numbers out of the app. Analysis runs locally. Community reporting is disabled. Clear the exercise on shared devices and remove any optional JSON download separately. Never use a warning to accuse a provider.

[SDG 12.8](documents/guides/README.md#chapter-sdg) is the primary aim through informed consumption. Digital skills (4.4) and inclusion (10.2) need testing. Informed borrowing (1.4) and access to understandable terms (16.10) are aspirations. No change in financial outcomes is established.

See the [learning protocol](documents/research/README.md#chapter-phase-2), [evidence walkthrough](documents/research/README.md#chapter-phase-5) and [paper source](documents/research/TrustLens.tex). The proposed voluntary study needs guide approval. Native-language, physical phone and assistive technology checks remain open.

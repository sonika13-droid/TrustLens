# TrustLens • Review II audit and rehearsal

BMSIT&M · 1BSOP308 · 60 marks. Use the [college diary](../college/BMSIT-Project-Diary.docx) for assessment criteria. The [release record](RELEASES.md) covers 1.3. The crop controls described below are in the updated local offline build. The existing public downloads and installed applications predate this change.

## What to finish first

| Marks | Show the committee | Work still open |
|---|---|---|
| Design · 10 | Trace a checkbox from the DOM analyser to the warning. Trace a photo from local OCR to editable text to policy rules. | Prepare a one-slide diagram. Explain the trade-off between silence and missed warnings. |
| Data and validation · 10 | Show the 30 English regression examples, the missed clauses, and the [OCR comparison](../research/OCR-EVALUATION.md). | New provider-separated evaluation with two independent readers remains pending. Record disagreements and resolve them before scoring. |
| Implementation · 15 | Demonstrate the fictional checkout, local checker, a refusal, mobile layout and offline handout. | Rehearse on the actual presentation laptop. Retest the exact phone build before presenting it as tested. |
| Ethics · 5 | Fictional screens, reporting off, editable text, consent and no public participant records. | Fill the private study contact and retention fields. Verify a working correction contact before public recruitment. |
| Viva · 5 | Explain one correct detection, one missed risk and a harmless choice. | Rehearse a timed talk and concise answers. |
| Documentation · 10 | Paper draft, reproducible data, study kit and diary template. | Finalise the separate Word or LaTeX report, authors, guide, references, weekly evidence, contributions and signatures. Check both report and paper in Turnitin. The diary specifies below 15% each. Confirm submission dates with the guide. |
| Societal contribution · 5 | Show what a first-time shopper can learn without installing software or keeping an account. | Obtain guide approval for the no-workshop approach. Document real use if approved, maintenance ownership and review dates. |

No completed departmental report, slide deck, signed diary, similarity results or independent human outcomes were verified in the repository. Keep private records outside Git and cloud sync.

## Photo check on this branch

Use a fictional image for the demonstration. In offline Chrome at 360 CSS pixels, one illustrated document gave 23 review rows. Selecting the body text reduced that to two. Five of six manually selected phrases matched on the whole page and six matched inside the selected area. This measures a hand-selected area on one document, with no independent labels. It does not establish overall OCR accuracy. The same test read a two-line Hindi fixture and a three-line English, Hindi and Kannada fixture with both 249 values in each. Repeated copies were identical and counted once. No private images or transcriptions are included.

If the crop button is disabled, move the boundaries apart. A selected area must fit within four million pixels and encode to at most 8 MiB. The button replaces the current draft. Always compare again after a retry.

## Before the panel

1. Open [the offline build](../research/TrustLens-offline.html) in Chrome. Bookmark [the live backup](https://trustlens-taupe.vercel.app/). Open [the decision cards](../research/Decision-cards.pdf), [paper draft](../research/TrustLens.pdf) and [blank study kit](../Study-Kit/README.md).
2. Use a fictional text image and a blank image. Avoid certificates, customer data and real transactions. Charge the phone and check its language and local voice selections.
3. From the trustlens folder in PowerShell with the existing dependencies installed, run the following. Leave the window open. Close any previous copy of the demo first.

```powershell
$env:CHROME = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
node tools/demo.js
```

The demo opens practice and a fictional loan in a separate Chrome profile. If the extension fails to load, use chrome://extensions in that profile, enable Developer mode, choose Load unpacked and select the folder containing manifest.json. Refresh the loan tab. If time is short, start with the offline page. Stop the demo with Ctrl+C afterward.

## Seven-minute walkthrough

| Time | Action and talking point |
|---|---|
| 0:00 | Ask “Would you pay ₹690 for a ₹600 bag?” Explain that a shopper can learn to check preselected extras, renewal, fees and cancellation. SDG 12.8 is the main intended contribution. Inclusion under 10.2 is a question to evaluate. |
| 0:30 | **Spot tricks** → rain cover. Compare the total before and after removing the ₹90 extra. Show the restarting timer and explain why to pause and check. |
| 1:15 | **Money** → compare ₹10,000 offered with ₹8,301 received. Untick ₹499 insurance. The borrower gets ₹8,800. ₹12,000 repayment stays fixed in this fictional example. Only ₹499 is optional. |
| 2:00 | **Check text or image** → paste “Your music plan is billed monthly until you cancel.” Select **Analyse text**. Point to the evidence, consequence and action. Then try “At every new moon we take another fifty rupees from your saved wallet until you write to us.” Check the repeat payment yourself even if no warning appears. |
| 2:50 | Select the correct screenshot language before importing. For mixed text choose Mixed. Compare both 249 values with the image. Expand remaining lines if shown. Choose **Show region** to inspect a line. If artwork interferes, use **Crop and read again**, frame only the text, then replace the draft. Check dates, currency and decimals. Edit, confirm and analyse. Try the blank image and explain why an unreadable result cannot establish safety. |
| 4:00 | Switch to the desktop fictional loan. Identify the ₹499 insurance, open the warning, click **Get Money Now** and go back from the pause. Remove the extra. Mobile Edge is advisory only. If available show the phone warning on the separate fictional ₹49 checkout. |
| 5:00 | **Aa · Accessibility** → larger text. Try the language menu and local speech if installed. Show the printable card. Select the preferred language before starting the learning check. |
| 5:40 | **Practise → Compare my skills before and after practice**. Show the first decision and a reason. Explain six unaided choices, six guided practice examples and six new unaided choices. The scored questions are English. Use a separate tab for the rest of the demo. |
| 6:20 | **Evidence** → show missed clauses and export options. Give the limits below. End with “Can a learner spot the next unwanted charge independently?” |

## Evidence and viva

- The frozen policy set contains 30 passages. The engine detected 12 of 19 positive labels and missed seven. Precision 1.00, recall 0.63, F1 0.77. Multiple labels can occur in one passage. These are familiar regression cases. A warning-free result does not prove safety.
- The recorded adaptive OCR comparison reduced character error from 19.1% to 4.0% on synthetic text. Exact financial amounts stayed at 6/10. This is why the reader must verify amounts. The new crop controls have no population-level accuracy estimate.
- OCR uses trained local Tesseract models. Rules explain matches. A separate statistical comparison addresses wording variation. Explain the layers separately. Offline file checks stay local. Opening linked policies can cause network requests.
- [Ten public terms pages](PUBLIC-PAGES.md) completed selected desktop compatibility checks. Five required a manual scan at observation. Use fictional pages in the panel.
- For a shorter demo use Spot tricks, Money, the text checker and Evidence. Leave the extension and OCR ready for questions.

## Validation without a workshop

Obtain approval first. Follow the [study protocol](../research/study/PROTOCOL.md) and print the [fieldbook](../Study-Kit/TrustLens-Fieldbook.pdf). Invite 10–15 consenting adults individually. Alternate AB and BA, avoid coaching, record correct action plus reason, track false alarms on harmless choices and retain incomplete counts. Enter anonymous returns in a private copy of Human-Study.xlsx. Leave the public templates blank. Report limits of a small voluntary sample.

Separately use the [independent evaluation plan](../research/PHASE-3.md) for 40–50 concern/benign pairs across five areas, two blinded readers and reconciled labels. Keep provider families separate. Use Detector-Validation.xlsx for aggregates. Arrange native Hindi and Kannada review, actual audio, TalkBack and 200% zoom. Never claim reduced losses or improved learning before collecting appropriate evidence.

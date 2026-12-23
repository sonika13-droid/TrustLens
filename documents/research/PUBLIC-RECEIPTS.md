# Public receipt OCR • development check

The goal is to recover legible amounts when a receipt has shadows, broken print or very little ordinary prose. The test uses the bundled English model in offline Chrome. No image is sent to an OCR service. The model itself is unchanged.

## Sources and reproduction

Download the two public Asprise examples [SG-01.jpg](https://asprise.com/ocr/api/img/demo/SG-01.jpg) and [SG-20.jpg](https://asprise.com/ocr/api/img/demo/SG-20.jpg) and four [Azure sample receipts](https://github.com/Azure-Samples/document-intelligence-code-samples/tree/66364dd9562934d5a55cfdc629336a691c60a219/Data/receipt) named in the table below. Keep original filenames in a local directory outside Git. SG-01 and SG-20 had SHA-256 prefixes ab53fa56b0a98b85 and c79615ed8f7d4bb1. The repository contains no copies of these public examples.

Set CHROME to the Chrome executable. Run `node tools/ocr-public.js <directory>` from the project root. To repeat the baseline, use the same probe with the standalone HTML from 476e4c3 in a separate checkout. The probe uses the existing browser automation package and never downloads the samples. Run one browser job at a time. Contention can cause a timeout. A refused read has zero recovered amounts.

## What counts

Compare distinct printed decimal values per image with the editable draft before user correction. Match only exact decimal strings. Decimal point and trailing zeros matter. The reference list is a manual reading of visible prices, tax, discounts, payments, rates and balances. It excludes dates, phone numbers and identifiers. Repeated amounts count once within each image. The comparison ignores signs, currency symbols, line association and which receipt an amount belongs to. The second photo contains two receipts. A correct number in the wrong row can therefore score. These development examples informed the changes. They are neither a blinded benchmark nor evidence of general accuracy.

| Image | Baseline matches | Updated matches |
|---|---:|---:|
| SG-01.jpg | 0/6 | 1/6 |
| SG-20.jpg | 2/9 | 2/9 |
| contoso-receipt.png | 0/5 | 3/5 |
| receipt-app-like.png | 9/9 | 9/9 |
| receipt-hotel.png | 3/7 | 0/7 during contention, 3/7 alone |
| receipt-invoice-like.png | 6/6 | 6/6 |

The first full run recovered 21 of 42 distinct values versus 20 before. The hotel image hit the 60-second limit during a concurrent test run. An isolated retry took 31.2 seconds and recovered three values, bringing the comparison with that retry to 24/42. The shadowed photo recovered 999.00, 99.99 and 104.40. Its subtotal and final total were still withheld. The café image retained only 0.35. Its printed 2.95 was read differently at two resolutions. Do not infer the amount. No unmatched two-decimal values appeared in the updated probe. This does not rule out other errors, including missing decimal points.

The English receipt path uses an extra reading at source scale or estimates the paper brightness in a worker. It preserves the original for inspection. Two readings may disagree about an item while agreeing on a single identical currency token. The draft can retain that token alone while the disputed line remains flagged. Compare the draft against the image before checking. Crop multiple receipts separately. No physical Android, native-language receipt or field validation was performed for this change.

## Optional perspective correction

Select an image and wait for the first reading. When the reader finds a light sheet on a contrasting background it offers **Straighten and read**. For side-by-side sheets choose **Read left sheet** or **Read right sheet**. Compare the draft with the original image before confirming. Use **Compare with original draft** to check a new reading without switching away. When a sheet fails, the editor restores the original text with a warning. **Restore original draft** recovers the first reading and any edits made before straightening. Save subsequent edits before switching sheets. Manual crop remains available.

The pixel worker finds light, low-colour connected regions in a preview up to 360 pixels on its longer edge, fits four edges and resamples the selected quadrilateral with a projective mapping. It considers at most two documents. The first OCR pass stays unchanged. Weak borders, coloured paper, clipped edges, strong shadows, stacked pages and curved documents can fail. The controls are experimental. Hindi and Kannada UI text awaits native review.

In offline desktop Chrome at 360 CSS pixels, SG-01 gave 0.35 on the original and 2.95, 10.00 and 4.65 after correction (one versus three of six). The corrected draft still missed the total. SG-20 gave 90.90 and 26.27 originally. Both sheets were detected. The corrected left image gave no draft and the right gave only 26.27 (one versus two of nine distinct values across both sheets). These are development photos used to adjust the method. Neither result supports replacing the original automatically. The browser check verified restoration and fresh confirmation. Cancellation of an edited draft was checked separately with a mocked reader.

To repeat after setting CHROME and downloading the samples as described above, use PowerShell in the project root.

```powershell
$env:TL_STRAIGHTEN = '1'
node tools/ocr-public.js data/paper SG-01.jpg SG-20.jpg
```

Per-sheet counts use the full image reference list. Never add repeated values across sheets. A failed read that displays the original draft counts as zero new matches. The updated reader was installed on a Samsung SM-M356B and the APK hash was verified. The results above are from offline desktop Chrome. On the Samsung test build before the warning scroll adjustment, SG-01 went from zero to two of six reference amounts (2.95 and 10.00). SG-20 initially included 26.27 and 90.90. The right sheet retry lost all decimal amounts. The safeguard restored the original draft. This protects the transcription but adds no new matches. Two examples cannot establish an overall accuracy gain.

## Price agreement follow-up (ba93122)

Offline desktop Chrome full-image results using the same probe and distinct decimal metric above. SG-01 improved from 1 to 2 of 6 and Contoso from 3 to 4 of 5. SG-20 matched 2/9, app 9/9, hotel 3/7 and invoice 6/6. Total 26/42, zero unmatched distinct decimal strings. These development results do not verify item assignment, signs, currencies or unseen images.

On Samsung SM-M356B, SG-01 improved from 0 to 1/6 before correction and 2 to 3/6 after correction (2.95, 2.40, 10.00). The total 5.35 was still missing. SG-20 remained at 2/9. The right retry lost all decimals and displayed the warning, retaining both amounts with confirmation unchecked. Partial loss was exercised with a simulated retry only. No comparison can catch a price absent from both drafts.

# TrustLens · Independent learning guide

Open [the standalone edition](../research/TrustLens-offline.html) in a current browser. Choose Home to start with the receipt, or Practise to complete the six questions. You do not need an account, an instructor or an internet connection. External help websites require a connection.

## Try this in five minutes

1. Choose **Accessibility**. Switch on senior mode or high contrast, adjust the text size and test Read aloud on the Money page. Stop ends speech. Only locally installed voices matching the content language are used. If unavailable, install a device voice or use your screen reader. Controls reset on reload.
2. In **Spot tricks**, untick the cover. Compare the bill. In **Money**, try removing insurance. Repeat in Hindi or Kannada if helpful. Changing the language resets the current exercise. Translations await native review.
3. Choose **Check text or image**. Set **Screenshot language** to English, हिन्दी or ಕನ್ನಡ before choosing the file. Use a clear, cropped screenshot of a fictional checkout in one language. PNG, JPEG and WebP files up to 8 MB and 16 million pixels are supported. Do not select a real statement, ID or other private file.
4. Compare the editable text with the image, particularly amounts, dates and words like “not”. For English, check the currency, decimals and dates, correct errors and tick the confirmation before selecting **Analyse text**. Each edit resets confirmation. A skipped-line message means you should compare against the original. OCR can silently omit words or digits even without that message. With Hindi or Kannada text, verify the transcription and select the experimental check for recurring payments, processing fees or cancellation restrictions. The limited rules and translations await native review. Words or lines can be missed even when some text is readable. A failed read leaves the field empty. Crop more tightly or type the passage manually. OCR may still make mistakes. It reads words only and cannot infer whether a checkbox was selected. The extension separately inspects live page controls.
5. The rule engine highlights known patterns. A separate experimental notice appears when both local classifiers flag the text. Neither silence nor an alert establishes that an offer is safe or unlawful.
6. In **Practise**, answer all six questions. The learning plan groups the results by optional extras, repeat payments, loan costs and privacy. Print it or save it as PDF before navigating away. The links suggest skills to practise. Scores are limited to those six examples. They do not measure financial vulnerability or personal ability.

## Offline web application

The standalone HTML file works directly. To use the installable PWA instead, start **node server/server.js** from the trustlens project root, then open http://127.0.0.1:8787/ in Chrome on that computer. Wait for the first load and choose **Install or use offline** at the bottom. Use the browser's installation command where available. For a phone on a different device the site needs an accessible HTTPS deployment. Localhost points to the device itself. The [hosted release](https://trustlens-taupe.vercel.app/) can differ from local development branches. Check the build before recording results.

The service worker caches the public app, bundled English, Hindi and Kannada OCR, classifier, public comparison tables and pattern descriptions. It excludes registry queries and form submissions. Changing offline assets requires updating the cache version in web/sw.js before deploying. The single-file edition has no service worker.

## Privacy and limits

Processing runs on the device. The application does not send screenshots to an OCR service or save them to browser storage. The language selection may be saved. The input and results clear on navigation. A downloaded or printed report stays wherever you choose to save it. Local speech skips the pasted source and quoted excerpts. The scored literacy rounds and full policy checker use English. The experimental regional check covers only three topics. The two simulators and decision cards include Hindi and Kannada drafts.

See [the technical supplement](../research/ML-NOTES.md) for the limits of model evaluation.

# Phase 1 integration review

This branch combines the Android MV3 work at e97cacb with the locked OCR files at ce8701f and selected source changes from the supplied archive (SHA-256 e9f34ebdd0907b43f4b189574c5cff5e1320ec786f60ebb66c34e3d80cb3d793). The existing public downloads are earlier builds. Do not use them to demonstrate this branch.

## What to try

1. Open the [offline checker](../research/TrustLens-offline.html) locally. Choose Check text or image. Try the cookie notice, choose a section and inspect the original words. No cookie state is read or changed.
2. Try a fictional subscription with a separate refund paragraph. Change review section and language. Choose a local voice, start reading, pause, adjust speed, resume and stop. Highlighting may be estimated without engine boundary events. Missing voices need local installation. Hindi and Kannada wording awaits native review.
3. Try a mixed screenshot. Inspect uncertain regions, edit the draft and confirm it before checking. The [OCR evaluation](../research/OCR-EVALUATION.md) describes prior measurements on the locked reader. Amounts still need manual verification.
4. Run `node tools/extension-build.js desktop` or `node tools/extension-build.js android`. Load the printed directory in a separate desktop Chrome test profile. Try [the fictional checkout](../../demo/mobile-checkout.html) through HTTP, then open Read aloud or View details. Multiple findings can be filtered by source and topic. Desktop keeps its original action confirmation. Android is advisory and omits linked fetching. The [Canary guide](ANDROID-EXTENSION.md) covers device checks. The earlier CRX does not contain this reader.
5. Build a separate test APK with `./android/build.ps1 -OutputApk "$PWD/data/TrustLens-phase1.apk"` in PowerShell after creating data if needed. The script uses a disposable signing key. Test in an isolated profile or emulator. An installed package signed with another key cannot be updated in place. Keep the current installation until its owner approves replacement.

## Evidence boundaries

- The repository's native bridge, screenshot access, file limits, keyboard insets and local-only speech checks remain. Word progress, selected-text sharing, a launcher icon, system Back and user-invoked printing were adapted to this bridge. Select a local destination for fictional print tests. The supplied APK, alternate bridge, screenshot restriction and debug installer were not imported.
- The extension retains the original consent guard on desktop and the stricter Android site rules. No tracking-query rewrite, additional host grant or automatic mobile link request was added. Only the reviewed public shop description fields are taken from linked HTML. Private page quotes are excluded from warning narration.
- Run `npm.cmd test` and `npm.cmd run eval`. Compare with `node tests/eval.js fixtures/labelled-final.json --claude --verbose`. The default matches 12 of 19 labels with zero false positives. The supplied candidate matches 19 with zero false positives on the same 30 previously inspected examples. The two scores answer a regression question only. The candidate and its separate plain-language cases stay in tests until new provider-separated, independently labelled data are available. The historical paper, classifier hash and evidence assertions were retained.
- Set CHROME to the installed executable and run each tests/*e2e.js with Node. Chrome emulation cannot establish Android installation, speech quality, TalkBack usability, hardware performance or learning outcomes. Use fictional examples only. The local APK and extension builds have not been released.

## Integration verification

205 Node tests passed with zero skips. Eleven Chrome suites passed across the run and targeted reruns. Inclusion initially failed on voice-picker overflow and passed after wrapping. Both extension targets passed again after the final review control changes. Five mobile widths ran in desktop Chrome. Ten scripted risks displayed, five controls stayed quiet. The test records warning-host discovery at 184–386 ms and state retrieval at 201–396 ms during concurrent tests. These ranges are desktop observations only. Real Tesseract ran on the standalone and cached web apps. Native speech in the browser suite used mocks.

The separately generated local test APK passed Android SDK v2 and v3 signature verification. The manifest declared no permissions. The embedded HTML and receiver matched their source files byte for byte. No device was connected. Physical speech, printing, Back, text selection, Edge Canary, TalkBack and pronunciation remain unverified. No production deployment, release or merge is included.

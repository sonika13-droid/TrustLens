# TrustLens 1.3 release record

[Live checker](https://trustlens-taupe.vercel.app/#check) · [Original build at 82c41b9](https://github.com/sonika13-droid/TrustLens/tree/82c41b9) · [APK and ZIPs](https://github.com/sonika13-droid/TrustLens/releases/tag/v1.3.0) · [Experimental Android extension](https://github.com/sonika13-droid/TrustLens/releases/tag/android-extension-v1.3.0-alpha.1)

The refreshed downloads include the OCR crop controls and updated Review II guidance. See the release notes for the exact revision. The original Git tag is unchanged. The 22 December 2026 release includes a blue interface, directional page transitions, reduced-motion support and a fix for horizontal scrolling at 320 pixels. Vercel reported success. The production app.js, styles.css and sw.js matched the local files.

## Choose a download

| File | Contents |
|---|---|
| TrustLens-Review-II.zip | 253 project files including tests and documentation |
| TrustLens-Documents.zip | 89 files including the study kit and college material |
| TrustLens-Community.zip | 30 files for community use including the offline app |
| TrustLens-share.apk | Android 1.3 test app for shared photos and text |
| TrustLens-Android-1.3.0.crx | Experimental 1.3.0 Edge Canary extension for visible pages |

Use the community package for demonstrations. Keep completed forms and personal data out of GitHub. The APK has a new test key. Replacing an older installation may clear local app data. The extension requires website access and provides advisory warnings only. [Installation and limitations](ANDROID-EXTENSION.md).

## Evidence and limits

- 221 unit tests passed. Across runs, 13 browser suites passed including reruns after two motion fixes. On the frozen 30 examples, policy precision was 1.00, recall 0.63 and F1 0.77. These figures do not measure OCR accuracy.
- Samsung SM-M356B test builds displayed the expected navigation headings and read fictional Hindi, Kannada and mixed-script fixtures. OCR ran before the final layout adjustment. Edge Canary 162 showed a ₹49 warning above Pay. Release binaries passed signature checks and were not reinstalled in that run.
- [Ten selected public pages](PUBLIC-PAGES.md) completed desktop checks using the Android extension build. Five required manual scans at the observation point. No guarantee applies to a whole website.
- Native language review, TalkBack, audible speech, zoom and independent human evaluation remain open. No societal outcome has been measured.

## Verify downloads

Run `Get-FileHash -Algorithm SHA256 .\TrustLens-share.apk` in PowerShell, substituting the downloaded filename. Compare the result with the matching filename in the [ZIP and APK checksums](https://github.com/sonika13-droid/TrustLens/releases/download/v1.3.0/SHA256SUMS.txt) or [experimental CRX checksums](https://github.com/sonika13-droid/TrustLens/releases/download/android-extension-v1.3.0-alpha.1/SHA256SUMS.txt).

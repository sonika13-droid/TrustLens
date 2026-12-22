# TrustLens 1.3 release record

[Live checker](https://trustlens-taupe.vercel.app/#check) · [Source at 82c41b9](https://github.com/sonika13-droid/TrustLens/tree/82c41b9) · [APK and ZIPs](https://github.com/sonika13-droid/TrustLens/releases/tag/v1.3.0) · [Experimental Android extension](https://github.com/sonika13-droid/TrustLens/releases/tag/android-extension-v1.3.0-alpha.1)

The published archives capture the source revision above. Later documentation edits on main do not change those downloads. The 22 December 2026 release includes a blue interface, directional page transitions, reduced-motion support and a fix for horizontal scrolling at 320 pixels. Vercel reported success. The production app.js, styles.css and sw.js matched the local files.

## Choose a download

| File | Contents | Bytes |
|---|---|---:|
| TrustLens-Review-II.zip | 253 project files including tests and documentation | 19,161,556 |
| TrustLens-Documents.zip | 89 files including the study kit and college material | 9,558,875 |
| TrustLens-Community.zip | 27 files for community use including the offline app | 9,170,005 |
| TrustLens-share.apk | Android 1.3 test app for shared photos and text | 8,602,533 |
| TrustLens-Android-1.3.0.crx | Experimental 1.3.0 Edge Canary extension for visible pages | 78,951 |

Use the community package for demonstrations. Keep completed forms and personal data out of GitHub. The APK has a new test key. Replacing an older installation may clear local app data. The extension requires website access and provides advisory warnings only. [Installation and limitations](ANDROID-EXTENSION.md).

## Evidence and limits

- 221 unit tests passed. Across runs, 13 browser suites passed including reruns after two motion fixes. On the frozen 30 examples, policy precision was 1.00, recall 0.63 and F1 0.77. These figures do not measure OCR accuracy.
- Samsung SM-M356B test builds displayed the expected navigation headings and read fictional Hindi, Kannada and mixed-script fixtures. OCR ran before the final layout adjustment. Edge Canary 162 showed a ₹49 warning above Pay. Release binaries passed signature checks and were not reinstalled in that run.
- [Ten selected public pages](PUBLIC-PAGES.md) completed desktop checks using the Android extension build. Five required manual scans at the observation point. No guarantee applies to a whole website.
- Native language review, TalkBack, audible speech, zoom and independent human evaluation remain open. No societal outcome has been measured.

## Verify downloads

Run `Get-FileHash -Algorithm SHA256 .\TrustLens-share.apk` in PowerShell, substituting the downloaded filename. Compare with the matching release's SHA256SUMS.txt and the values below.

```text
e9f3c2ef31ded2489d56c388e46c4a763727da7585323c9cdc7f07a95e5d99db  TrustLens-Review-II.zip
5e1b83dbc78411419d5bbccd9f68719e0960a30c2ccca6dfa56c9e162609dcdb  TrustLens-Documents.zip
81eb0e4efba069a12ffc3b15fd9ef47525cccac84fcf96cbc2bbf440a2df0207  TrustLens-Community.zip
d84ae68925ec90be5c43c83b4a1fcdc85c7f5c7ce4fceade2bbeb2a301d75e7e  TrustLens-share.apk
45ae280ea622921102210be40c9effe51c9e9f208f3290ad7d909bc4ba79e3a1  TrustLens-Android-1.3.0.crx
```

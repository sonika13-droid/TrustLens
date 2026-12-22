# TrustLens — Android Chromium Extension (Experimental)

This guide documents the experimental Android Manifest V3 build of **TrustLens**, initially targeting **Microsoft Edge Canary for Android**. It reuses the desktop detection engines and multilingual UI while adapting manifest permissions, packaging, and warning placement for mobile screens.

> **Status:** Verified in desktop Chrome touch emulation (`320px`–`768px`) and automated unit/CRX tests. Phase 5 also verified selected flows on one physical Samsung phone in Edge Canary. See section 6 for limits.

---

### Read a warning aloud

On a fictional checkout, tap **Read aloud** directly on the card or beside a warning in the popup. Open the speed and voice settings to adjust playback. Pause, resume or stop as needed. If the card cannot fit around payment controls, open the popup.

The reader requests a matching local English, Hindi or Kannada voice. If none is offered, use the written guidance or check offline voices in device speech settings. Browser support varies. There is no online fallback. Hindi and Kannada wording awaits native review.

**Physical Edge checks still required** — With a fictional fee, test each installed voice offline on both surfaces. Confirm that only the warning title, explanation and action are spoken. Verify that the quoted fee and page text are omitted. Check missing voices, TalkBack navigation, 200% zoom, stop on dismissal and access to Pay and Cancel. Record actual results separately from simulated speech.

### Check linked terms on demand

Open the extension popup on a fictional checkout and tap **Check linked terms**. Automatic checks and **Scan this page** stay on the page. Only the linked check requests documents from the site. It needs connectivity and the site can observe the request, including the IP address. The extension asks the browser to omit credentials and referrers. Requests do not send the checkout text to a TrustLens service.

The Android content script checks up to two visible links with standard terms or privacy paths on the same scheme, host and port. Examples include /terms, /legal/terms-of-service and /privacy-policy. Fragments share one request. Query strings, embedded credentials, redirects and other origins are excluded. No background worker, additional permissions or PDF reader are required.

Open details to see which checks completed. Only UTF-8 English HTML or plain text of at least 400 trimmed characters and at most 512 KiB per response is considered. The request deadline is 10 seconds. Short, translated or script-rendered policies may be missed. A response passing these checks can still omit content. If a check is incomplete, read the original terms yourself. Results are temporary and may clear when the page changes.

On physical Edge, verify a standard link, a redirect, offline mode, a disabled site and a checkout with no eligible link. Confirm that no automatic request occurs and that failed checks never receive a score.

## 1. Architecture & Shared Codebase

Instead of maintaining a separate browser or duplicating the detection engines, [tools/extension-build.js](../../tools/extension-build.js) generates isolated `desktop` and `android` extension directories from the same source files under `data/extensions/` (gitignored):

- **Shared without modification:**
  - `src/policy-engine.js` — local weighted-feature policy clause scorer
  - `src/i18n.js` — English, Hindi (`hi`), and Kannada (`kn`) translations (Hindi/Kannada pending native review)
- **Shared with Android-aware adaptation:**
  - `src/dom-analyzer.js` — dark-pattern DOM heuristics (`prechecked`, `urgency`, `scarcity`, `countdown`, `fake_timer`, `confirmshaming`, `hidden_optout`, `lopsided_choice`, `bundled_consent`, `fine_print`, `auto_debit`, `trial_trap`, `permission_request`)
  - `src/content.js` — closed Shadow DOM warning card, SPA/DOM mutation observer, per-site mode (`auto` / `always` / `never`), manual rescan
  - `popup/popup.html`, `popup/popup.css`, `popup/popup.js` — mobile viewport (`width=device-width,initial-scale=1`), ≥44px touch targets, page-only controls
- **Android-only adapter (`src/android.js`):**
  - Detects explicit positive-amount `extra_fee` (e.g., processing/convenience/platform/handling fees) and `basket_extra` ("automatically added to your basket/cart/order") on visible non-editable nodes while ignoring zero fees, negated wording, and separate order totals.
  - Excludes `[contenteditable]`, `textarea`, `[role=textbox]`, `[hidden]`, `[inert]`, and `[aria-hidden=true]` from evidence.
  - Implements `place(card, details)` using `window.visualViewport` and bounding boxes of interactive controls (`nav`, `header`, `footer`, `button`, `input`, `a[href]`, `select`, `textarea`, `iframe`, `video`, etc.) so the warning card only appears in an unobstructed band (≥180px height, `width >= 240`, `height >= 280`, no open `<dialog>` modal).

---

## 2. Desktop vs. Android Compatibility Matrix

Microsoft lists Android API families in its [Edge API matrix](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/api-support). These entries describe platform capabilities. We have only run this extension in desktop Chrome.

| Capability | Desktop Chrome | Android target and remaining check |
|---|---|---|
| MV3, top-level content scripts | Automatic at document idle | Confirm injection and site grants on HTTP and HTTPS in Canary |
| Action popup | Toolbar | Android action API listed. Check actual menu, sizing and focus |
| Local storage | Preferences | Android API listed. Verify persistence after restart |
| Runtime and tabs | Popup messaging | Both listed. Test active-tab selection and recovery after suspension |
| Background worker | Badge and policy fetching | Omitted. No mobile worker lifecycle dependency |
| Host permissions | Limited same-origin policy requests | No explicit fetch grants. Static match patterns still request access to HTTP and HTTPS pages |
| Offscreen documents | Local PDF extraction | Listed for Android but intentionally omitted along with PDF files |
| Private browsing | Browser settings | Manifest requests exclusion. Verify on the device |

The broad [content-script match warning](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions) reflects automatic page inspection. Only explicit site preferences and settings persist in extension storage. Timer state is in memory. The popup receives the current host and matched excerpts locally. Do not use sensitive pages during testing.

---

## 3. Mobile Detection Methodology & Privacy Guarantees

- **On-device only:** All DOM and clause analysis runs locally in the content script; no page data is sent to a TrustLens server.
- **Advisory, never blocking:** Warnings never intercept payment clicks, disable checkout buttons, or prevent dismissal. When insufficient screen space is available (e.g., narrow viewports with open modals or crowded sticky bars), the in-page card stays hidden and findings remain accessible via the toolbar popup.
- **No false certainty:** Absence of warnings never implies a site is safe; TrustLens highlights matched evidence, plain-language consequences, and a single next step.
- **Per-site control & private browsing:** Users can set a site to `Auto`, `Always` or `Never` in the popup. Manual scans respect `Never` and storage failures (`fail closed`). Community reporting remains disabled.

---

## 4. Packaging & Experimental Sideloading (Edge Canary Android)

> **Experimental vs. Public Distribution:** Sideloading a `.crx` via Edge Canary Developer Options is strictly for **local developer testing**. Public distribution requires store review and verified publisher signing.

### Build & Pack Locally

1. Set `CHROME` to a local Chromium/Chrome/Edge executable (used only as the CRX3 packer):
   ```powershell
   $env:CHROME = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
   node tools/pack-android.js
   ```
2. Outputs:
   - Unpacked Android extension directory: `data/extensions/android-<id>/`
   - Packed CRX3 file: `data/extensions/android-<id>.crx`
3. **Signing key security:** `tools/pack-android.js` stores the RSA-2048 signing key at `%LOCALAPPDATA%\.trustlens-signing\canary.pem` (outside the Git repository) and throws an error if pointed inside the repo. Never commit `.pem`, `.crx`, or `data/extensions/`.

### Verify before installation

Packing now requires the original signing key and verifies the generated file before reporting success. To check an existing CRX independently, use a trusted checkout of this branch. No private key or network connection is required for verification.

```powershell
node tools/pack-android.js --verify .\data\extensions\android-rlEB7u.crx
```

Substitute your own file path. Stop on any error. The verifier supports the single RSA-2048 proof layout generated by this project’s Chrome packer. It checks the public key fingerprint, extension ID and signature over the signed header and archive using [Chromium’s CRX3 format](https://github.com/chromium/chromium/blob/main/components/crx_file/crx3.proto). A different packing format needs review. A valid signature alone cannot establish that the package is current or its contents are safe.

Compare the complete SHA-256 with a trusted build record before installation. The Phase 5 test build is local only. Its SHA-256 is `ad9e81f052e4dcea08e6bbb39ae94afac9edf5643ed65f709673c46425bdc7b5`. A new build can have a different digest.

### Install on Microsoft Edge Canary (Android)

1. Install the official Edge Canary app on a test device. Record its build. Use a profile without personal accounts.
2. Copy the experimental CRX to Downloads. Compare its SHA-256 on the device with the verified local build or corresponding trusted release.
3. In Settings → About Microsoft Edge, tap the build number five times. Look in Developer options for **Extension install by crx**. This experimental route is described in [Microsoft’s project runbook](https://github.com/microsoft/amplifier-browser-bridge/blob/main/docs/ANDROID.md). Availability varies. If missing, blocked or disabled, stop. Do not bypass browser protections.
4. Select the file, read the access prompt, and confirm only if acceptable. Check that the extension remains enabled after restart.
5. Serve the fictional page over HTTP. With an authorized USB test device, run the following from the project root in PowerShell. Open http://127.0.0.1:8765/mobile-checkout.html on the phone. Stop the server with Ctrl+C and remove the USB mapping with `adb reverse --remove tcp:8765` when finished.

```powershell
adb reverse tcp:8765 tcp:8765
python -m http.server 8765 --bind 127.0.0.1 --directory demo
```

### Uninstall & Revoke Permissions

1. Open Edge Canary **Extensions** menu (or **Settings → Developer options / Extensions**), locate **TrustLens · Android experiment**, and tap **Remove / Uninstall**.
2. **Never** stops TrustLens scans on that host. It does not revoke a browser permission. Use browser site-access controls if available, or disable or remove this extension. Do not clear all browser data.

---

## 5. Verification Results (Desktop Chrome Touch Emulation)

- **Unit & integration suite (`node --test tests/*.test.js`):** **215 passed, 0 failed** (includes `tests/android-extension.test.js` and `tests/crx.test.js`).
- **Frozen English policy regression (`node tests/eval.js fixtures/labelled-final.json`):** `30 examples, micro P=1.00, R=0.63, F1=0.77` (unchanged).
- **Desktop extension E2E (`node tests/e2e.js`):** Passed.
- **Android touch-emulation E2E (`node tests/android-extension-e2e.js` on Chrome `159.0.8154.108`):**
  - Viewports tested: `320px`, `360px`, `390px`, `412px`, `768px` (dark and light color schemes, `isMobile: true`, `hasTouch: true`).
  - In the Phase 5 run, the page clock at warning-host discovery was 75–213 ms and at state retrieval was 80–222 ms. These single desktop observations include automation overhead and do not measure first paint or Android latency. The card was 248–320 CSS pixels tall. Dismiss met the 44-pixel target. No tested control overlap was observed.

  - Offline fictional state matrix (15 cases covering preselected extras, basket sneaking, extra fees, auto-debit, confirmshaming, cancellation obstruction, data sharing, permission requests, hidden opt-out, fake timer, and 5 benign controls): `missed: 0, alarms: 0, visible: 10`.
  - Verified SPA navigation, dynamic DOM updates, modal `<dialog>` suppression, scroll-to-bottom fee detection, `hi`/`kn`/`en` switching, and no unexpected requests to the loopback fixture server. This test does not monitor every browser process.

![Desktop Chrome at 390 CSS pixels showing a preselected insurance option with the Pay button clear](../research/screens/android-extension-emulation.png)

Desktop Chrome touch emulation of a fictional checkout. CPU, memory, TalkBack and physical Android performance remain unmeasured.

---

## 6. Physical Android Edge Canary testing

**1.3.0 follow-up, 22 December 2026.** After replacing 1.0.0, a fresh fictional checkout reported the running manifest as 1.3.0 in Edge Canary 162.0.4477.0 on the Samsung SM-M356B. At 384 CSS pixels wide, the ₹49 preselection warning ended at y=510.08 and Pay began at y=609.19. Read aloud was visible. Audio, TalkBack and zoom still need checks. The [published prerelease](RELEASES.md) is a separately signed rebuild of the same version. Use its release checksum.

### Historical Phase 5 run

Phase 5 used a Samsung SM-M356B, Android 17, Edge Canary 162.0.4477.0, English UI and a 384 × 671 CSS pixel viewport. USB debugging connected the physical browser to a temporary loopback fixture. The 78,951-byte CRX in Downloads matched the build digest above. Installation was user-reported. The extension menu, warning and popup were independently observed. The installed bytes were not extracted for comparison.

| Check | Observed result |
| --- | --- |
| Fictional checkout | The ₹49 insurance warning appeared. Its bottom was at 460 CSS px and Pay started at 609. One automated touch triggered one practice action. |
| Dismiss and changing content | One touch removed the warning. Adding a ₹59 processing fee produced a new warning. Removing both risks cleared the card. |
| Popup and terms | The Edge menu opened TrustLens and showed the preselected option. Check linked terms returned a completed check and the registered-post cancellation warning from a temporary fictional /terms response. The static server in section 4 alone does not supply this response. |
| Page zoom | A debugging command set the physical browser page scale to 2. The card hid at the narrower visual viewport and returned at scale 1. Browser text scaling and popup access while zoomed remain unverified. |
| Speech limitation | Read aloud reported no local English voice. Audible speech was not verified. |

These are device checks, not participant results. The temporary server and debugging port mappings were stopped. The extension and test CRX were left on the phone.

### Remaining checks

Perform on a test phone using fictional checkout/lending pages only. Record device model, Android version, Edge Canary build, language, and pass/fail without recording personal data.

- [ ] Sideload `android-*.crx` in Edge Canary via Developer options; confirm installation succeeds and `incognito` tabs remain excluded.
- [x] Open `demo/mobile-checkout.html` (served locally or over test HTTPS) at portrait width (`~360dp`–`412dp`). Confirm the warning card appears without covering payment/navigation controls and dismisses on a single tap.
- [ ] Verify popup opens from Edge Canary's extension menu, displays page findings, switches between `Auto` and `Never`, and persists across tab reload and browser restart.
- [ ] Switch language to Hindi (`hi`) and Kannada (`kn`) in the popup; check for text clipping, readability, and TalkBack announcement order.
- [ ] Test at 200% browser text/zoom scale and with on-screen keyboard open; confirm the card hides when insufficient space remains and findings stay reachable in the popup.
- [ ] Measure cold page-to-warning latency on-device and confirm zero unexpected battery/process crashes during normal scrolling and SPA navigation.
- [ ] Uninstall the extension and verify all local extension storage is removed.

---

## 7. Future Compatibility

- **Microsoft Edge Stable for Android** — After Canary validation, verify extension eligibility, distribution rules and installation separately. No stable release is promised.

- **Other maintained Chromium Android browsers:** Browsers that actively maintain MV3 `content_scripts` and `chrome.storage.local` support can reuse the same `android` build target after per-browser testing. **Discontinued browsers (such as Kiwi Browser) are explicitly excluded** and must not be targeted.
- **Firefox for Android (GeckoView):** Requires a separate compatibility target (using `browser.*` promises / `browser_specific_settings.gecko.android`, adapted `manifest.json` background/scripting configuration, and AMO signing) rather than the Chromium CRX3 pipeline.

---

## 8. Societal Relevance, Known Limitations & Future Scope

- **Reducing screenshot OCR dependence:** On mobile, taking screenshots, switching apps, and running OCR introduces friction and transcription errors (especially on small rupee amounts or mixed scripts). Inspecting live mobile DOM text directly lets consumers see warnings in place before tapping "Pay" or "I Agree".
- **Intended benefit vs. measured outcomes:** All current results reflect automated unit tests and desktop Chrome touch emulation on fictional pages. Real-world comprehension, usability for first-time borrowers, and physical Android performance remain **intended benefits** until verified with consented participants and real devices.
- **Known limitations:** Full English policy detection with limited regional page cues (`hi`/`kn` UI translations await native review); no cross-origin linked policy fetching in the Android build (`host_permissions` omitted); dependence on build-specific developer options for local installation.

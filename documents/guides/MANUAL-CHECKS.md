# Human checks before facilitation

Automated Chrome tests inspect the accessibility tree and a 320 × 360 CSS pixel viewport at device scale 2. Actual speech, browser zoom and touch remain unverified.

- With NVDA or another screen reader, activate Get Money Now. Check title, reasons, Back and Continue are announced once in logical order. Test Escape, Tab, Shift+Tab, Enter and Space. Verify visible focus returns and the next agreement warns again.
- At actual Chrome zoom 200% and 400%, scroll the warning, reach both buttons, then check the popup, paste results and web navigation for clipping. Repeat at 320px width and on a physical phone with the facilitator.
- Ask native speakers to verify Hindi and Kannada warnings and explain-back meaning. Check comprehension independently of the English facilitator.
- Use fictional data only. Record browser, zoom, language, expected and observed behaviour without identifying participants. Recheck after fixes.

## Automatic scanning and popup · Chrome checklist (pending)

Use a fresh profile and fictional pages only. Load the unpacked project root in chrome://extensions and reload existing demo tabs.

- Open ordinary news, search, blog and bank help examples. Confirm no new policy requests, badge or card. Open the popup and verify Not checked. Try Scan this page. Change Settings to Always, then Never. Restart Chrome and confirm the preference persists. Return to Automatic.
- Tab to a checkout control before a delayed preselected extra appears. Listen with NVDA. Expect a single polite warning, no automatic focus change, clear evidence and a next step. Check View details, close, Dismiss and keyboard navigation. Changing only a timer must not repeat a dismissed warning. Adding a different fee should warn again.
- Try Pay and I Agree with the card dismissed. Check that the pause dialog still interrupts each risky action, Escape restores focus, and confirming once performs exactly one action. Change risks while the dialog is open and verify stale confirmation is rejected.
- Scroll and resize a crowded checkout with sticky buttons at 200% and 400% Chrome zoom. Verify the warning avoids the controls, remains readable and can be dismissed. Check reduced motion, high contrast and visible focus in both themes. When no free space remains, verify the toolbar popup still exposes the findings.
- Review English, Hindi and Kannada for all six statuses, error recovery, long words, clipping, spoken language and the setting labels. Hindi and Kannada are pending native review.

## Mobile, keyboard and offline follow-up · pending human checks

- On a narrow display, enter a fictional clause, use Skip to content, then verify focus is on the main area and the draft remains. Open reading settings and press Escape. Check that focus returns to the control that opened it.
- Try an incomplete phrase. With TalkBack or NVDA, check that the field and its error are read clearly, and that editing clears the error. Verify the file picker describes the size and format limits.
- On a low-end phone, time a first launch, a repeat launch and a first image check separately. Record the device class, network condition and elapsed time without personal details. The startup benchmark measures initial scripts, not total data downloaded. Wait for the initial offline installation before disconnecting.
- After installation, enable airplane mode and reopen the app. Check a fictional sentence, read a lesson and try a fictional screenshot. Test a bookmarked home URL with a harmless query and the /index.html path. A fresh visit still requires connectivity unless using the standalone HTML.

## Phase 1 • Physical Android checklist — untested

Use a test phone and fictional screenshots only. Test a build made from this branch. Record version, Android and WebView versions, approximate screen width, network state, language and pass/fail. Leave unperformed checks marked pending. Keep no user screenshots or device identifiers.

- [ ] Install the PWA from a secure test origin. Wait for offline assets. Reopen in airplane mode. Separately install the test share APK. A changed test signature may prevent an upgrade. Record installation failures.
- [ ] Share fictional text and a cropped PNG from another app. Confirm the receiver opens, allows edits and does not submit automatically. Test cancellation, an oversized file and unreadable content. Android sharing defaults to English. Retry a failed image by changing Screenshot language.
- [ ] Open the APK from its launcher. Paste a fictional clause, then choose a saved image in each language. Check the keyboard and system bars do not cover actions. Take a screenshot of a fictional result inside TrustLens.
- [ ] Check the in-app warning, action and Read aloud. Switch interface languages and verify the wording stays editable. Try a missing voice, open Install offline voices, return and test installed voices and Stop offline. Confirm the spoken explanation omits the private quote.
- [ ] In each screenshot language compare a monthly charge with the source. Try ₹1,249.50 on its own line, a split symbol, local digits, blurred decimals and mixed scripts. Record exact matches, substitutions, omissions and refusals separately. Never assume the absence of an alert establishes safety.
- [ ] Before English analysis, try skipping confirmation. Check focus and the explanation. Confirm, edit the amount and verify confirmation resets. Replace the image, then clear during loading. Check for stale text. For Hindi and Kannada, confirm screenshot text before choosing the experimental check. Verify the exact quote and action. Check that a price alone does not imply automatic payment.
- [ ] With TalkBack and enlarged text, follow the reading order from file picker to status, text, confirmation and result. Check rotation, touch targets, contrast, focus and clipping. Ask fluent readers to check the translated prompts.
- [ ] Time cold launch to usable picker, selection to editable text and start to an explained choice separately. Record elapsed seconds, retries, errors and assistance. Include failed attempts. The 30-second decision goal is unverified.

| Build and device class | Check | Network and language | Seconds | Observed result or error | Status |
|---|---|---|---|---|---|
| | | | | | Pending |

## Phase 4 • Pending human inclusion review

- [ ] Two fluent readers independently explain each [draft example](../research/PHASE-4.md) and propose benign lookalikes. Record unclear words, incorrect suggestions, omissions and corrections. Do not use the development probes as independent accuracy evidence.
- [ ] Check keyboard order from the skip link through language, reading tools, navigation, text and results. Confirm focus is visible throughout at 200% and 400% zoom. Repeat with high contrast and a virtual keyboard.
- [ ] With NVDA and TalkBack, review announced language, confirmation errors, field labels, evidence and actions. Compare local speech with no voice installed and with each language installed offline. Verify the app's read-aloud feature never speaks the original quote.
- [ ] In airplane mode on a physical phone, compare an edited screenshot and a pasted sentence in each language. Record the device class, browser, branch revision, pass or failure and any assistance. Do not store private wording.

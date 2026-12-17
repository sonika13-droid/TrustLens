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

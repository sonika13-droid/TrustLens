# TrustLens consumer and technical threat model

Scope includes the Phase 4 Android linked terms changes. This is a source review and a proposed checklist, not a security certification. Use fictional data throughout. A warning identifies a cue. It cannot establish intent, legality or site authenticity.

## What a learner should do

| Example | Observable cue and limit | Independent action |
| --- | --- | --- |
| Optional cover already selected | A checked box may reflect an earlier choice. | Untick unwanted cover and compare totals. |
| Fee appears at checkout | Visible fee wording can be detected. A single view cannot prove when it appeared. | Compare the advertised and payable totals. |
| Trial becomes a subscription | Renewal terms may omit the first charge date. | Find the amount, frequency, first debit and cancellation route before agreeing. |
| Countdown, scarcity or guilt wording | A timer restart is observable. Inventory and visitor counts cannot be verified. | Pause and locate the decline option. |
| Loan mentions daily rates or deductions | Rate wording alone cannot establish total borrowing cost. | Compare cash received, dated repayments and all fees. |
| Contact access or recovery calls | A clause describes possible use. TrustLens cannot observe another app's permissions or conduct. | Question the need for access and review device permissions. |
| Data sale, liability exclusions or changed terms | Paraphrases and line breaks can defeat clause rules. | Read the original section and ask for clarification. |
| Imitation checkout with no flags | No identity check. An image can hide terms from live text checks. | Open the provider independently through a known channel before paying. |

Evidence resides in src/dom-analyzer.js, src/policy-engine.js and src/regional.js. See the [comparison and language limits](../research/PHASE-2-REGIONAL.md). For each demonstration record the expected action, actual warning or silence, and any missed or unnecessary warning. Never count silence as proof of safety.

## Technical boundaries and proposed verification

| Boundary | Existing safeguard | Remaining risk and acceptance check |
| --- | --- | --- |
| Host page and advisory | src/content.js uses a closed shadow root. src/android.js considers controls when placing the card. | Pages can remove or imitate a card. At 200% zoom ensure Pay and Cancel remain reachable and check findings independently in the extension popup. |
| Untrusted quotes | Treat every quote as data across the popup, card, offline view and draft. | Verify fictional text containing angle brackets and quotes remains literal on every surface. Shadow isolation alone cannot guarantee safe rendering. |
| Linked terms | src/background.js checks origin, rejects query strings and redirects, and omits credentials and referrers. tools/extension-build.js removes Android background fetching. | Android uses an [explicit same-origin check](ANDROID-EXTENSION.md) without new permissions. Both platforms reveal a request to the origin. The private-host check permits the same hostname. Verify unavailable links remain visibly unchecked and Android performs no automatic terms request. |
| Form contents | src/android.js excludes several editable and hidden areas from its text collection. | Exclusions do not cover every custom widget. Verify fictional input markers stay out of evidence, drafts and stored state on both platforms. |
| Android package | tools/pack-android.js keeps the signing key outside Git. The packer verifies the signature and pinned publisher. tests/crx.test.js covers modified bytes and an unexpected signing key. | Before distribution verify the package signature against a trusted publisher key and compare the release digest independently. Record physical Edge and TalkBack results separately. |
| Images and PDFs | web/ocr.js sets decode and recognition timers. src/background.js limits download size to 3 MiB and sets a fetch timeout. | These limits do not bound peak memory. Check cancellation, unreadable files and recovery on a low-memory phone. Compare decimals and currencies against the original before analysis. |
| Optional server | server/server.js defaults reporting off and escapes selected spreadsheet prefixes in csvCell. | Keep reporting off. Before enabling, verify privacy filtering, spreadsheet handling, admin access and human review. Repeated reports establish neither unique people nor wrongdoing. |

No new device tests, participant outcomes or independent security audit are claimed here.

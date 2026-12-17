# TrustLens decisions

## 17 December 2026 · Mobile baseline

- Use documents/PROGRESS.md as the single progress log. Keep repository instructions here at the root with AGENTS.md.
- Keep this audit documentation-only. Evidence and proposed fixes are in [the baseline report](documents/research/MOBILE-BASELINE.md). No implementation or deployment has been approved by this audit.
- The next step in the mobile plan is a voluntary observation session with five people. It is separate from the existing optional workshop. Do not report observations until actual participants have consented.
- Share-target experiments must preserve on-device processing, including when the service worker is absent. Retain file and paste fallbacks. English OCR remains the approved configuration until a separate language-data decision.
- Review reporting safeguards before considering enablement. The current threshold of three submissions is not evidence of three independent people. Keep reporting off.

Independent review and merge approval are pending.

## Mobile redesign follow-up

The owner deferred Days 3–4 and authorized incremental GitHub commits. Work stays on feature/mobile-first pending review. No merge or production deployment requested. The five-person session is still pending.

Incoming Android shares use a separate local receiver. A normal website share endpoint could receive content if a service worker is absent. For that reason the hosted PWA has no share_target endpoint. It keeps paste and screenshot upload. The optional Android test app runs the bundled offline page in a WebView with network loads blocked and requests no permissions. No new libraries.

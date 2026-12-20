# TrustLens • Seven-phase audit

Reviewed the cumulative Phase 7 branch at `4af7582`. Tested fixes through `a8eef33` on `audit/seven-phases`. This record covers the repository and local Chrome behaviour. No deployment, participant study or independent validation took place.

## Findings and evidence

| Phase | Reproduced issue and correction | Regression evidence |
| --- | --- | --- |
| 1 · Mobile reliability | A screenshot with dropped lines could headline a negative result. An incomplete read now has an explicit heading when there is no rule finding. | 098d19a · partial read, retained warning and reset tests. Offline file and cache refreshed. |
| 2 · Learning | Choosing Kannada navigation caused English assessment questions to use a Kannada voice. Speech now follows the activity language and separates choices. | cba5e37 · simulated voices plus Chrome keyboard flow for both orders. |
| 3 · Independent evaluation | A submitted development host could reappear under a different name on its child domain. Parent and child domains are excluded across splits. | 85f432d · overlap and distinct-host controls. Method hash refreshed. Existing comparison counts unchanged. |
| 4 · Inclusion | A zero interest rate suppressed a separate payable fee in Hindi and Kannada. The zero-fee test now excludes the recognised interest expression. | e5e89dd · authored development checks include actual zero fees. Native review pending. |
| 5 · Evidence | Missing category data broke rendering. An incomplete model table could look complete. The page now preserves learning guidance and indicates unavailable comparisons. | bcd5aa1 · missing category and missing model fixtures. |
| 6 · Academic readiness | Earlier documentation pointed at a superseded paper snapshot and workflow. [Reproduction](PROTOCOL.md) and [Review II](REVIEW-II.md) now distinguish the current evidence. | fc398ba · both LaTeX tables checked against the [snapshot](phase-3-regression.json), which matched a local rerun. |
| 7 · Human validation | A manually marked complete row could allow blank scores into arithmetic. The [worksheet](study/ANALYSIS.md) validates order, status and core values before deriving changes. | a8eef33 · structural checks only. No filled slips, simulated participants or spreadsheet execution. |

## Verification

- Node.js 24.17.0. `npm test` passed 145 tests with zero failures and zero skips. The Phase 7 handoff recorded 138 tests. Seven audit regressions were added after reproducing the gaps.
- `npm run eval` on 30 familiar English passages returned category micro precision 1.00, recall 0.63 and F1 0.77. Twelve correct labels, seven misses and zero false alarms. The fixtures were unchanged. No inference about unseen providers or financial outcomes follows.
- All ten Chrome scripts exited successfully. These cover cache upgrades, disconnection, extension behaviour, evidence, inclusion, learning, OCR, share bridge, startup and web flows. Run the following from the repository root in PowerShell with Chrome installed.

```powershell
$env:CHROME = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
foreach ($file in Get-ChildItem tests/*e2e.js) {
  node $file.FullName
  if ($LASTEXITCODE) { throw $file.Name }
}
```

- All 81 tracked JS and JSON files passed syntax parsing. The offline HTML matched the builder output and the active worker digest matched the asset set. No dependency, extension permission, reporting configuration or binary package changes were needed.

## Before any release or study

1. Verify actual zoom, keyboard focus, screen-reader announcements, offline voice quality and Android sharing on physical devices. A browser bridge test cannot verify the installed APK.
2. Arrange native review of Hindi and Kannada words and actions. OCR can withhold or misread amounts. Compare every digit with the original.
3. Use the [private evaluation protocol](PHASE-3.md) for new sources. Confirm provider ownership manually across aliases and sibling domains. Refreeze any reviewer packets prepared under a different method hash.
4. Obtain guide approval for the [study](study/README.md), complete contacts and retention terms, verify accessible returns and check the worksheet in the chosen spreadsheet software before collecting data.
5. Confirm authorship, team contributions and institutional submission checks. The project agreement requires a separate model review and human approval before merging. Keep production and local installation packages separate from this audit branch.

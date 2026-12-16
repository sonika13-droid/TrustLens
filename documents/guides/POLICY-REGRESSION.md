# Policy regression only

30 examples. 12 of 19 expected labels found, 0 false alarms. This set informed tuning and cannot estimate field performance.

| Category | Correct | False alarms | Missed |
|---|---:|---:|---:|
| contact_access | 2 | 0 | 0 |
| harassment_recovery | 1 | 0 | 0 |
| data_sale | 0 | 0 | 1 |
| auto_debit | 2 | 0 | 0 |
| high_cost | 1 | 0 | 0 |
| non_refundable | 1 | 0 | 1 |
| data_sharing | 1 | 0 | 1 |
| sensitive_data | 0 | 0 | 1 |
| perpetual_license | 1 | 0 | 0 |
| unilateral_changes | 0 | 0 | 1 |
| cancellation_obstruction | 1 | 0 | 0 |
| arbitration_waiver | 1 | 0 | 0 |
| tracking_retention | 1 | 0 | 0 |
| liability_waiver | 0 | 0 | 1 |
| consent_override | 0 | 0 | 1 |

## New sample collection

Use public provider terms only. Save source URL, retrieval date and effective date where available. Exclude personal details and private links. Pair each risk with benign wording on the same topic. Assign each provider group to one split before tuning. Keep near-duplicate templates together. Give two human labellers separate blank copies of the label columns. Use engine category IDs or [] for benign. Reconcile disagreements and record why. Keep the test providers hidden until rules are frozen. Export adjudicated rows as {"t":"clause","l":["category"]} in a JSON array per split for tests/eval.js. Report per-category counts and benign false alarms separately.

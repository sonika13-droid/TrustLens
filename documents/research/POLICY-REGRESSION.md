# Policy regression · 17 December 2026

The 30 frozen examples are regression checks only. Precision is undefined (—) when there are no predictions. A false alarm is a predicted category absent from the reference labels.

| Category | Correct alerts | Misses | False alarms | Precision | Recall |
|---|---:|---:|---:|---:|---:|
| contact_access | 2 | 0 | 0 | 1.00 | 1.00 |
| harassment_recovery | 1 | 0 | 0 | 1.00 | 1.00 |
| data_sale | 0 | 1 | 0 | — | 0.00 |
| auto_debit | 2 | 0 | 0 | 1.00 | 1.00 |
| high_cost | 1 | 0 | 0 | 1.00 | 1.00 |
| non_refundable | 1 | 1 | 0 | 1.00 | 0.50 |
| data_sharing | 1 | 1 | 0 | 1.00 | 0.50 |
| sensitive_data | 0 | 1 | 0 | — | 0.00 |
| perpetual_license | 1 | 0 | 0 | 1.00 | 1.00 |
| unilateral_changes | 0 | 1 | 0 | — | 0.00 |
| cancellation_obstruction | 1 | 0 | 0 | 1.00 | 1.00 |
| arbitration_waiver | 1 | 0 | 0 | 1.00 | 1.00 |
| tracking_retention | 1 | 0 | 0 | 1.00 | 1.00 |
| liability_waiver | 0 | 1 | 0 | — | 0.00 |
| consent_override | 0 | 1 | 0 | — | 0.00 |

Micro precision 1.00, recall 0.63, F1 0.77. No measured change on the frozen set.

[Four new development excerpts](public-dev-2026-12-17.json) include source URLs and access dates. Source dates are not claimed. Keep all four providers out of test splits. The rule tests check explicit continuation and exceptions for prepaid or remaining service. Before editing, both continuation probes were missed and the prepaid exception triggered. These are engineering checks only. Human annotations remain empty. Independent providers and two labellers are needed to estimate generalization.

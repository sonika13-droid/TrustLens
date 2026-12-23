# Historical technical baseline • 16 December 2026

Version 1.0.0. See [current evidence](../guides/README.md#chapter-releases) for later results.

## What the tests established

I ran both commands from the trustlens folder using Node.js 24.17.0.

~~~text
node --test tests/*.test.js
node tests/eval.js fixtures/labelled-final.json --verbose
~~~

All 28 automated tests passed. They cover policy rules, sample web interfaces, translation checks, benchmarks and the server. The separate Chrome end-to-end test was not run. This review did not establish browser compatibility, accessibility, translation quality or outcomes for real users.

On the 30-example final fixture, the checker correctly identified 7 risk labels, missed 12 and produced 1 incorrect label. Labels count individual risk categories. One passage can produce both a miss and an incorrect label.

| Measure | Result | Meaning |
|---|---:|---|
| Precision | 87.5% | 7 of 8 flags matched the expected category |
| Recall | 36.8% | 7 of 19 expected risk labels were found |
| F1 | 0.52 | Combined measure of precision and recall |

Both automatic debit examples were missed, including a lender withdrawing instalments directly from a bank account. A photo advertising licence was incorrectly labelled as contact access. These are examples of why people should still read the source. The sample is small, with only one or two examples for many categories. It cannot establish field accuracy. These figures apply to policy text only. Interface detection needs its own evaluation.

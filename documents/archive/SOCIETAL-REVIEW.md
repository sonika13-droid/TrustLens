# TrustLens | Societal project review

16 December 2026 · Version 1.0.0 · Source review and local test results

## Recommendation

Use TrustLens in a supervised digital-literacy workshop with fictional websites. Keep community reporting disabled during the pilot and defer public site rankings. The strongest immediate benefit is helping people notice a questionable choice, read the relevant wording and decide what to do next. The project has yet to demonstrate that people make better decisions or avoid harm in real use.

### A focused project statement

Can first-time online borrowers and shoppers recognise unwanted add-ons and recurring payments before agreeing to them? TrustLens highlights suspicious interfaces and explains selected English clauses. A workshop can test whether participants can identify the risk, explain its consequence and choose a safer action independently.

This is a direct fit for the consumer awareness objective described under SDG 12.8 in [the project's SDG plan](../guides/SDG.md). Treat inclusion under SDG 10 as a goal to evaluate through language and device access. Reserve claims about institutional accountability for evidence of actual use by consumer groups or institutions.

## What already works well

| Component | Value for the community | Evidence in the project |
|---|---|---|
| Browser extension | Shows a warning while the user can still reconsider a choice | Page highlights and a pre-agreement dialog in src/content.js |
| Policy checker | Lets a facilitator show the original clause alongside an explanation | Local rules in src/policy-engine.js and a paste tool in web/app.js |
| Privacy controls | Users can inspect the proposed report before choosing to share | popup/popup.js builds a limited payload and previews it |
| Teaching materials | A facilitator can demonstrate suspicious patterns without using a real account | demo/loan-app.html and demo/terms.html |
| Community service | Includes a way to challenge a listing and request a correction | Dispute and removal routes in server/server.js |

Local scoring is a strength. Fetching linked policies still makes network requests, and optional reports include a hostname. Explain both to participants. A hostname alone can disclose a sensitive service or organisation.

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

Both automatic debit examples were missed, including a lender withdrawing instalments directly from a bank account. A photo advertising licence was incorrectly labelled as contact access. These are useful workshop examples of why people should still read the source. The sample is small, with only one or two examples for many categories. It cannot establish field accuracy. These figures apply to policy text only. Interface detection needs its own evaluation.

## Improvements in priority order

### Before the first workshop

1. **Make incomplete checks visible.** In src/content.js, policy scores start at zero. In popup/popup.js, a page with interface findings can submit that zero even when the policy was never read. Show separate states for unchecked, failed, partially checked and completed scans. Omit unavailable scores from registry averages and show the number of completed checks. Test a page with a suspicious checkbox and an unreadable policy. Users should see “Policy unavailable” and the registry should receive no numeric policy score for that check.

2. **Explain the result without implying certainty.** The hand-weighted rules in src/policy-engine.js produce a number that popup/popup.js displays as a percentage. The repository provides no evidence that these percentages predict actual likelihood. Replace them with the matching words, a plain-language consequence and an action. For example, “The fee may repeat each year. Check the renewal date and how to cancel.” When nothing matches, say “No warning found. Check fees, renewal and cancellation yourself.”

3. **Describe language coverage accurately.** Update web/app.js and the introduction to the demo. Detection targets English text. English, Hindi and Kannada explanations are available, with native review pending for Hindi and Kannada. Ask fluent speakers to review warnings and have participants explain them in their own words. Provide a facilitator-led option for phone-only participants. The desktop extension cannot be assumed to reach them.

4. **Recheck each consequential decision.** In src/content.js, guardAcknowledged stays true after the user proceeds. A later agreement within the same document may receive no warning. Limit acknowledgement to the current action and risk set. Test two distinct agreements without a page reload. Confirm the second warning appears, keyboard focus returns correctly and each confirmed action executes once.

### Before publishing community data

5. **Correct the independence claim.** server/server.js groups by host and uses COUNT(*) with a default threshold of three. That establishes three submissions. It does not establish three people, despite the wording in web/app.js and both project documents. Change the wording now. Require human review before listing a site, document the reason and review date, and test that repeated submissions alone cannot publish a listing. Assign someone to handle corrections and publish a contact and response timeframe.

6. **Explain sampling bias.** popup/popup.js excludes reports with no findings. Averages therefore describe voluntarily submitted flagged pages. They cannot show how frequently a site uses a pattern across all visits. Label the sample and avoid best/worst rankings. Use fictional examples for public demonstrations.

### Next development cycle

7. **Improve detection and measurement together.** Start with recurring payments, fees and cancellation. Collect publicly available clauses with source dates, include benign lookalikes and get two reviewers to label them independently. Resolve disagreements and split by provider to avoid repeated templates across sets. Keep the current final fixture for regression checks once it informs changes. Evaluate new work on a fresh, untouched set. Report counts and false alarms per category. In tests/benchmark.test.js, replace the assertion requiring recall below 0.60 with a regression floor. A documentation reminder should not fail a genuine improvement.

8. **Test the complete experience.** Run the Chrome test in tests/e2e.js with CHROME set to the installed browser path. Add realistic multi-step pages, delayed content and benign countdowns. Check keyboard navigation, screen-reader announcements, zoom and small screens. Record failures and retest before unsupervised distribution.

## Proposed pilot and evidence for submission

Recruit approximately 20–30 consenting adults through a college or community partner. This is a proposed feasibility study. No participants or outcomes are claimed here.

| Stage | Activity | Evidence |
|---|---|---|
| Baseline | Each participant reviews three fictional examples unaided, including one harmless choice | Correct risk identifications, false alarms and chosen actions |
| Assisted practice | Review a preselected add-on and a recurring fee with TrustLens, then inspect a missed clause | Whether participants can explain the warning and catch the miss |
| Independent follow-up | Use three comparable new examples without assistance. Swap the two example sets for half the group | Change in correct decisions and false alarms |
| Feedback | Ask what was confusing and which language and device worked best | Anonymous notes and prioritised revisions |

Use a predefined answer key. Give one point per scenario for the appropriate action with a correct explanation. Compare paired scores out of three using random participant codes. Count how many improved, stayed the same or declined. Report harmless choices incorrectly rejected separately. A proposed success criterion is a median gain of at least one point without a rise in false alarms. A short workshop measures immediate learning. Longer follow-up would be needed to establish lasting behaviour change.

Use fictional details throughout. Avoid collecting browsing history, account information, phone numbers or real financial documents. Allow withdrawal, agree on a deletion date and present results in aggregate. Include the scenario sheets, scoring key, anonymised results, limitations and one change made in response to feedback in the final submission.

## Suggested demonstration

Open the fictional loan page, ask the audience what they would check before continuing, then reveal the highlights. Show a detected clause and a missed automatic payment example side by side. End by asking participants to find the payment amount, frequency and cancellation terms themselves. This demonstrates both the tool's usefulness and the judgement users still need.

# Self-guided study materials

## Contents

- [Phase 7 • Can people recognise an unwanted commitment independently?](#chapter-readme)
- [Data analysis worksheet • complete privately after approval](#chapter-analysis)
- [Voluntary participation and withdrawal](#chapter-consent)
- [Limitations statement for Review II](#chapter-limitations)
- [TrustLens • Try six everyday decisions twice](#chapter-participant)
- [Asynchronous study protocol • Draft for guide approval](#chapter-protocol)

---

<a id="chapter-readme"></a>

# Phase 7 • Can people recognise an unwanted commitment independently?

**Awaiting guide approval. No participants or results are represented here.**

| Audience | Material |
| --- | --- |
| Guide and study lead | [Testing protocol](#chapter-protocol), [analysis plan](#chapter-analysis) and [limitations](#chapter-limitations) |
| Adults considering participation | [Participant information and detachable slip](#chapter-participant) and [consent instructions](#chapter-consent) |
| Authorised reviewers only during collection | [Blank results template](RESULTS.csv) and [analysis worksheet](#chapter-analysis) |

Use the [offline app](../TrustLens-offline.html) from the approved version. Give participants only the offline file, completed consent information, instructions and marked order slip. Keep the worked examples in the repository README and the answer keys away from participants before the first round.

**Before release** confirm college clearance, contacts, withdrawal cutoff, record destruction, accessible formats and private return arrangements. If the proposed box excludes people who cannot visit campus, agree an accessible alternative with the guide before recruiting. Never put filled forms or spreadsheets in Git, a synced project folder, a public issue or a deployment.

## Review II evidence

Show the six-decision workflow for implementation and the two assessment orders for engineering design. Use the blank worksheet to explain validation and report uncertainty. Discuss consent and deletion for ethics. For societal relevance, explain why refusing a harmless choice also matters. Report actual team contributions separately. Preparation alone supplies no evidence of impact.

---

<a id="chapter-analysis"></a>

# Data analysis worksheet • complete privately after approval

Use a private copy of [RESULTS.csv](RESULTS.csv) outside Git and cloud sync. Import the header into a local workbook. Never overwrite the repository template. Start with one row per consenting slip, including unsuccessful attempts. Enter only the codes below. Blank means missing, never zero. No free text, identities, consent signatures, device details or file exports.

## Entry and checks

| Columns | Allowed values |
| --- | --- |
| A order | AB or BA as returned. Leave ambiguous order blank. |
| B status | complete, incomplete or invalid. Apply the rules below. |
| C stop_stage | start, first, practice, second, report or blank. Only for incomplete slips. |
| D difficulty | none, reading, controls, device, interrupted, other or blank. |
| E and F before and after score | Integers 0–6. One point requires correct action **and** reason. |
| G and H before and after false alarms | 0 or 1 for refusing the single harmless choice. |
| I and J before and after seconds | Optional nonnegative whole seconds. Elapsed time includes interruptions. |
| K and L before and after help | yes, no or blank for unknown. Never infer independence from a blank. |

- **Incomplete** means an explicitly unfinished attempt or unavailable report. Keep order, stage and difficulty when supplied. Leave round measures blank.
- **Complete** requires both rounds finished, valid order and all four core counts E–H. A round with a false alarm cannot score six. Exclude contradictory or missing core entries from paired analysis as **invalid**. Retain counts of invalid returns. Missing or unusable optional fields stay blank without excluding a valid pair.
- Check every row against the paper twice. Do not guess, fill in missing scores or discard declines. Resolve transcription errors before calculating. Exclude slips without consent entirely.

## Compute change for the same person

Save a private workbook separately from the blank CSV. Add columns M through Q. Enter the validation formula in Q first. Copy formulas down only to entered rows after checking the slips. Formulas use English spreadsheet names and comma separators.

In Q2 enter `=IFERROR(AND(B2="complete",OR(A2="AB",A2="BA"),C2="",COUNT(E2:H2)=4,MIN(E2:H2)>=0,E2=INT(E2),F2=INT(F2),OR(G2=0,G2=1),OR(H2=0,H2=1),E2+G2<=6,F2+H2<=6),FALSE)`.

Q checks that all four core values are numeric, both scores are whole and neither round claims six points alongside a false alarm. Check every row marked complete with Q false against the original slip. If unresolved, mark it invalid. Never fill blanks with zero.

| Column | Row 2 formula | Meaning |
| --- | --- | --- |
| M | `=IF(Q2,F2-E2,"")` | Paired point gain from −6 to +6 |
| N | `=IF(Q2,H2-G2,"")` | Change in harmless refusals |
| O | `=IF(AND(Q2,ISNUMBER(I2),ISNUMBER(J2)),J2-I2,"")` | Optional time change in seconds |
| P | `=IF(AND(Q2,K2="no",L2="no"),M2,"")` | Gain when both rounds explicitly report no help |

Use all complete pairs for the primary descriptive comparison. Use P separately to assess sensitivity to help. A claim about independent performance needs the help information. Report how many responses have unknown help. Do not treat a missing or empty subset as zero.

For a maximum of 15 slips use rows 2–16. Reconcile unexpected returns with the guide before analysis and extend every range together if required. For summaries of raw columns use only Q true rows. For example, use `=IF(COUNT(M2:M16),MEDIAN(FILTER(E2:E16,Q2:Q16)),"unavailable")` for the before median in spreadsheets supporting FILTER. Otherwise copy only valid pairs into a separate private sheet before summarising. Hiding rows alone can leave invalid values in calculations. Compute the median of individual differences, which can differ from subtracting group medians.

| Private summary field | Calculation or instruction | Observed |
| --- | --- | --- |
| Approved version and collection window | Record deviations separately without identifying details | |
| Issued AB and BA | Aggregate dispenser counts | |
| Consenting returns | Complete + incomplete + invalid. Reconcile with issued totals without inferring reasons for nonreturn | |
| Incomplete attempts | Count by stop stage, including missing stage | |
| Difficulties | Count each category and missing responses across consenting returns | |
| Invalid returns | Count and group reasons | |
| Valid pairs | `=COUNT(M2:M16)` and count by AB / BA | |
| Scores before and after | Median E and F among complete pairs, each out of six | |
| Primary paired gain | `=IF(COUNT(M2:M16),MEDIAN(M2:M16),"unavailable")` | |
| Improved / unchanged / declined | Count numeric M above, equal to and below zero. Sum must equal valid pairs | |
| False alarms before and after | Sum G and H separately among complete pairs, each divided by valid pairs. Count new refusals and resolved refusals separately | |
| Order effects | Within each order, record valid count and median M | |
| Time | Count numeric O and report median O if available | |
| Help | Count any yes, both no, and remaining unknown. Report count and median P if available | |

**Interpretation to complete:** Among ___ complete pairs, the median change was ___ points. Harmless refusals changed from ___/___ to ___/___. ___ declined and ___ attempts were incomplete. The main uncertainty was ___. Proposed revision based on the observed difficulty ___.

If no pairs are available, report that paired change cannot be estimated. If scores rise alongside more false alarms, describe both directions. Report no pass threshold or causal effect. Apply the [limitations](#chapter-limitations) and suppress small groups before sharing any summary.

---

<a id="chapter-consent"></a>

# Voluntary participation and withdrawal

**Draft. Do not distribute until the guide approves the study and the team fills every field below on the distribution copy.**

| Information to give every participant | Approved details |
| --- | --- |
| Institution, project lead and study version | |
| Study questions and withdrawal contact | |
| Independent college contact for concerns | |
| Private return box location and closing date | |
| Who can access slips and private records | |
| Destruction date for paper and electronic records | |
| Approved audience for grouped findings | |

## Decide before you start

Read the [participant sheet](#chapter-participant) first. Ask questions before deciding. If anything is unclear, wait. Only take part if all the statements below are true.

- I am at least 18. I understand the purpose, the timed rounds and the fictional practice.
- I know participation is optional. I can decline, skip optional questions or stop without penalty or loss of access.
- I understand that reading or making choices may be uncomfortable. I can stop even if I have already started.
- I understand what the slip contains, who can read it and when records will be destroyed. Someone might recognise an unusual combination of results.
- I understand that only grouped results may be shared, including missed decisions, difficulties and unsuccessful attempts.

If you agree, proceed privately. If you decline, return nothing. There is no signature or name field. This process requires college approval for consent without a signature.

## You control submission

Use **Clear this session** or close the activity. Delete any downloaded file separately. To withdraw at any point before anonymous submission, keep or destroy the slip. Tick the consent box only if you still agree when returning the slip. Use the closed box listed above. Once slips are mixed we cannot identify and withdraw an individual response. Questions and concerns are still welcome through the listed contacts.

Never send the team a JSON file, screenshot, message containing answers, financial document or phone number. The app does not submit your results.

---

<a id="chapter-limitations"></a>

# Limitations statement for Review II

This proposed exercise measures immediate performance on fictional decisions. There are no participant findings yet. Technical regression scores measure detector behaviour and cannot stand in for learning.

- **Who can participate.** A small voluntary sample, English assessment, device access and a physical return box may exclude people with the greatest barriers. Hindi and Kannada explanations await native review. No conclusion about language equity or wider adoption follows.
- **What a gain means.** Familiarity, answer review, guessing, prior exposure and differences between sets can affect change. Alternating AB and BA helps inspect order effects. It cannot establish equal difficulty or remove the absence of an untreated comparison group.
- **What the score misses.** Choosing a reason differs from explaining it unaided. Only one harmless choice per round tests false alarms. A perfect starting score leaves no room for improvement. Interruptions affect elapsed time and help is optional and self-reported.
- **Who may be missing.** People who struggle may never return a slip. Anonymous submissions cannot reliably establish unique participants, true order or unsupervised independence. Include unfinished and invalid counts. Avoid attributing nonreturn to a specific cause.
- **Privacy and accessibility.** Rare answer combinations may be recognisable. Suppress small cells. Check paper access, screen readers, real phones and withdrawal instructions with the guide. A missing complaint does not establish accessibility.
- **Scope of claims.** The study cannot establish long-term retention, safer real purchases, prevented losses, legal compliance or achievement of an SDG. Report declines, increased refusals and failed attempts even when the median improves.

---

<a id="chapter-participant"></a>

# TrustLens • Try six everyday decisions twice

**Draft for adults aged 18 or older. Wait for the approved information and consent sheet before starting.**

We are studying whether practice helps people recognise unwanted spending on their own. Your choices can help us find examples that are confusing or difficult to use. There is no guaranteed benefit. You can take part privately at a time that suits you. No meeting, purchase, account or payment is needed.

You need a device that opens the supplied offline HTML file and can display English. The two rounds are in English. There is no time limit. Each round measures elapsed seconds, including pauses. The exercise may be tiring or frustrating. Stop whenever you want. Your marks and access to TrustLens will not change.

## How to take part

1. Read the [consent instructions](#chapter-consent). Decide privately. If you agree, take one order slip and keep it beside you. Do not write your name.
2. Open the supplied TrustLens offline file. Choose your display settings first. Use **Practise → Compare my skills before and after practice**. Select **A then B** for AB or **B then A** for BA. Leave other examples until later.
3. Select **Start first round**. Make six choices. For each, choose what you would do and why. Work on your own without looking up answers. If you needed help, you can say so or leave that question blank.
4. Select **Practise with feedback**. Explore the six fictional situations at your own pace. Read the feedback. Stay on this screen because leaving the activity, reloading or changing language clears the exercise.
5. Select **Start second round**. Try six different choices independently. You may use your usual accessibility tools throughout.
6. At **Your learning report**, use the slip below if you want to share your results. You can skip the help questions. No file download is required. Explore the other tools freely afterwards.

## Your choice to share or withdraw

Nothing is sent automatically. Use **Clear this session** or close the page to stop. Remove any file you downloaded separately, especially on a shared device. To withdraw, discard the slip before returning it. After anonymous submission we cannot find your slip to remove it. Even without names, an unusual combination of answers or times might be recognisable in a small group. Only grouped findings may be reported.

---

### Detach and return only this slip in the approved closed box

Use ticks and digits only. Leave unavailable values blank. Do not include contact details, screenshots or real transactions. Submit once only.

- [ ] I am 18 or older, read the supplied information and voluntarily agree to share these entries for the study.
- Order □ AB  □ BA
- Finished both rounds □ Yes  □ No
- If unfinished, where did you stop? □ Before starting  □ First round  □ Practice  □ Second round  □ Report unavailable
- Optional difficulty □ None  □ Reading  □ Using controls  □ Device or connection  □ Interrupted  □ Other

| Copy from the report if finished | Before | After |
| --- | --- | --- |
| Points out of 6 | | |
| False alarms out of 1 | | |
| Seconds (optional) | | |
| Needed help? (optional) | □ Yes □ No | □ Yes □ No |

An unfinished attempt is useful too. Returning a slip is always optional.

---

<a id="chapter-protocol"></a>

# Asynchronous study protocol • Draft for guide approval

**Status — preparation only.** No live transactions, recruitment or observations are part of this draft. Ask whether first-time consumers recognise unwanted commitments independently on fresh examples after self-guided practice.

## Before inviting anyone

1. Obtain written guide approval and any required college clearance. Review the [participant sheet](#chapter-participant), [consent process](#chapter-consent), accessible formats, anonymous return method, retention period and analysis plan together. Record approval privately. Do not proceed with blank contact fields or if anonymous consent is disallowed.
2. Freeze the source commit, standalone HTML copy, scoring version and closing date. Confirm the offline file opens on intended devices. Check text size, keyboard and screen reader access. Supply the instructions on a separate sheet so a phone user need not leave the app. Provide a private place to ask questions.
3. Invite 10–15 adults who self-identify as inexperienced online shoppers or borrowers. Use an open invitation free of academic pressure. No attendance list, identity checks, demographics or contact database. Offer the same access to the tool for anyone who declines. State the English reading requirement.
4. Prepare identical folded sets of instructions with only an order mark. Issue in alternating order AB, BA, AB, BA and so on. AB begins with A, BA begins with B. Offer one per consenting adult through a single sequential dispenser. Keep only totals issued per order. Never link issue order to a person. Do not replace dropouts to improve results.

## One independent sitting per adult

Use only the supplied fictional [learning activity](../TrustLens-offline.html). Participants select the printed order themselves. No coaching or answer key before the first six decisions. Allow accessibility tools throughout. The optional help question does not distinguish types of help.

After round one, allow review and independent exploration of the six guided practice examples. Give no hints during the six fresh decisions. Explore other routes after the second round to prevent session loss and inconsistent exposure. If the session fails, offer the unfinished slip option. Do not request a scored retry. The [scoring specification](../README.md#chapter-phase-2) describes the app's local behaviour.

## Anonymous collection

Use a locked, unattended box with identical folded slips. No electronic return, sign-in, serial number, timestamp or observed submission. Respect withdrawal before deposit. Mix slips before opening. Discard unticked submissions without transcribing them. Segregate any identifying material for secure disposal under college procedures. Never copy it into the study records.

Enter only permitted fields from consenting slips into a private, unsynced working copy outside the repository. A second authorised reader checks transcription against the slips. Keep incomplete and invalid attempts visible in counts. A missing slip gives no information about why a person stopped. Do not infer unique people from submissions. Restrict access and destroy slips, working files and backups by the approved date.

Report grouped results only. Suppress identifiable small groups and combinations. Do not publish individual rows or a breakdown that allows suppressed values to be inferred. Record deviations and unresolved accessibility failures. No outcome can be reported until approved collection and review are complete.

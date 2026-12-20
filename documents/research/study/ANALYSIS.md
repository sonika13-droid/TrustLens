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

If no pairs are available, report that paired change cannot be estimated. If scores rise alongside more false alarms, describe both directions. Report no pass threshold or causal effect. Apply the [limitations](LIMITATIONS.md) and suppress small groups before sharing any summary.

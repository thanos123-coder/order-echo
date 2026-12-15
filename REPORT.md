# Order Echo

Engineering and data · Product report · Version 0.2.0 · 15 December 2026

**Build controlled rerun pairs for tests that pass in isolation but fail in particular sequences.**

## Who would open it

An engineer has a test that fails after a shared setup in three runs but passes in isolation. They need a small controlled rerun experiment from existing logs.

## Find real controls in prior runs

An order-sensitive failure occurs after several earlier tests. The original risk ranking compares every run with the candidate against every run without it. It then proposes a control sequence that might already have passed, failed or never been executed. That distinction changes the next rerun.

Matched control and exposure sequences to observed runs and added outcome-specific next steps.

Select `matchedControls` in **Results**. For each proposed experiment, compare exact ordered prefixes with and without the candidate. A zero control count means you still need to run the experiment. Mixed controls warrant another trial.

**Worked example** — Run 2 already supplies a passing control for seed. An additional failure from the same empty prefix makes that evidence mixed.

## Research and comparison

* [pytest · Flaky tests](https://docs.pytest.org/en/stable/explanation/flaky.html) — Reliance on shared state and order can become visible when execution order changes. A rerun needs an explicit order and context.

* [odflaky · Order-dependent tests](https://github.com/IlYabrov/od-flaky) — A polluter can be neutralized by an intervening cleaner, and a passing test may need a state-setter. Keeping the rest of the prefix in order is essential.

Systematic rerunners execute new permutations to isolate order dependence. For existing logs a cheaper first step is looking for a control with the same other tests in precisely the same order. This narrows the next experiment without claiming causation.

## Design and verification for version 0.2

Cross-check every proposed control against prior runs. Show exposed and matched-control pass and failure counts, example run IDs and the next experiment when evidence is missing, conflicting or consistent with the suspicion.

Index the full ordered prefix before the first focus occurrence with unambiguous array serialization. Preserve repetitions. For each of the top twenty hypotheses, remove all occurrences of its candidate only and look up that exact prefix. Count exposed repeats as well. A comma or space in a test name cannot collapse two sequences.

**Check this case** — In the sample run 2 is an observed passing control for run 1. Add a failing run with the same empty prefix and the result becomes mixed. A similar-looking sequence with an extra setup test must not be treated as a match.

This is matching on names and order alone. Machines, clocks, input data and hidden state may still differ. The proposed experiment must be confirmed in a fresh environment.

**Implementation limits** — Matching compares earlier test names and their order. Environment and input differences can still explain an apparent relationship.

## Follow-up review

Both proposed rerun sequences are now available as unambiguous JSON arrays.

Read exposedSequence and controlSequence in matchedControls when test names contain commas or spaces.

**Regression case** — A single test named a, b is one array entry and remains distinct from two tests named a and b.

The comparison removes every occurrence of the proposed candidate before the first focus test.

## Alternate example · The control run also fails

Mark pay in run 2 as failed. Failure rates with and without seed are both 100%, so the difference drops to zero and no rerun pair is proposed.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `ranking` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Check excluded runs before interpreting a failure difference. Only the first occurrence of the focus test in each observed run contributes an outcome.

## Why build a separate tool

Compare previously exported runs across languages and design matched controls for the preceding test most strongly associated with failures.

Try that task with [IlYabrov/od-flaky](https://github.com/IlYabrov/od-flaky) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`test order dependency stars:>=1000`](https://github.com/search?type=repositories&q=test+order+dependency+stars%3A%3E%3D1000) returned 1 of up to 12 leads. [`order dependent tests stars:1..999`](https://github.com/search?type=repositories&q=order+dependent+tests+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`runs`** — run names an execution, position is the unique test order in that run, test is a stable name and passed is boolean.

* **`focus`** — One row names the target test.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Sort each run. Consider only tests preceding the first target occurrence. Compute failure fractions with and without each preceding test. Rank observed differences and keep unpaired evidence explicit. Use a failing history to propose two sequences differing in one exposure.

## What to do with the result

Inspect the denominators and rerun the pair under identical conditions. Add the outcomes to the history and reconsider the ranking.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`runs`** — `run` (string), `position` (number), `test` (string), `passed` (boolean)

* **`focus`** — `test` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`summary`** · 1 → 1 rows. `target`, `observed`, `failures`, `excluded`.

* **`excluded`** · 0 → 0 rows. Empty in both examples.

* **`ranking`** · 1 → 1 rows. `test`, `withCount`, `failedWith`, `controlCount`, `failedWithout`, `difference`.

* **`pairs`** · 1 → 0 rows. `test`, `run`, `exposed`, `control`.

* **`matchedControls`** · 1 → 0 rows. `test`, `run`, `exposedSequence`, `controlSequence`, `exposedPass`, `exposedFail`, `controlPass`, `controlFail`, `passingRun`, `failingRun`, `action`.

* **`cases`** · 2 → 2 rows. `run`, `failed`, `prefix`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

Run order is observational. Shared setup, code versions and co-occurring tests can confound associations. The proposed pair does not establish causality.

## Acceptance cases

Later tests are excluded. A predecessor present in every run has no control estimate. Duplicate positions fail.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Does not count later tests
* No unexposed run
* Ambiguous run
* A misspelled focus excludes runs once regardless of their length
* An observed empty prefix is a control
* A mixed exact control calls for a new trial
* Prefix matching distinguishes names containing separators and actual sequences
* Control sequences retain punctuation in test IDs

## Pilot before broader release

Measure the number of reruns needed to reproduce a known order issue compared with shuffled execution.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.

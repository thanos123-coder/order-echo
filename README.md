# Order Echo

Build controlled rerun pairs for tests that pass in isolation but fail in particular sequences.

An engineer has a test that fails after a shared setup in three runs but passes in isolation. They need a small controlled rerun experiment from existing logs.

## Find real controls in prior runs

Matched control and exposure sequences to observed runs and added outcome-specific next steps. Run 2 already supplies a passing control for seed. An additional failure from the same empty prefix makes that evidence mixed.

Both proposed rerun sequences are now available as unambiguous JSON arrays.

![Order Echo offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `matchedControls` in Results. For each proposed experiment, compare exact ordered prefixes with and without the candidate. A zero control count means you still need to run the experiment. Mixed controls warrant another trial.

Read exposedSequence and controlSequence in matchedControls when test names contain commas or spaces.

Matching compares earlier test names and their order. Environment and input differences can still explain an apparent relationship. The comparison removes every occurrence of the proposed candidate before the first focus test.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**The control run also fails** — Mark pay in run 2 as failed. Failure rates with and without seed are both 100%, so the difference drops to zero and no rerun pair is proposed.

Choose **Compare examples** to load the second case and inspect `ranking`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Check excluded runs before interpreting a failure difference. Only the first occurrence of the focus test in each observed run contributes an outcome.

## Input reference

- **`runs`** · run names an execution, position is the unique test order in that run, test is a stable name and passed is boolean.
  
  Headers — `run`, `position`, `test`, `passed`
- **`focus`** · One row names the target test.
  
  Headers — `test`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `summary` · 1 sample rows
- `excluded` · 0 sample rows
- `ranking` · 1 sample rows
- `pairs` · 1 sample rows
- `matchedControls` · 1 sample rows
- `cases` · 2 sample rows

First row of `matchedControls` from the included example

```json
{
  "test": "seed",
  "run": "1",
  "exposedSequence": "[\"seed\",\"pay\"]",
  "controlSequence": "[\"pay\"]",
  "exposedPass": 0,
  "exposedFail": 1,
  "controlPass": 1,
  "controlFail": 0,
  "passingRun": "2",
  "failingRun": "",
  "action": "reproduce observed difference"
}
```

Inspect the denominators and rerun the pair under identical conditions. Add the outcomes to the history and reconsider the ranking.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv matchedControls
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace runs=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `order-echo --demo`. Remove it with `npm uninstall --global order-echo`.

## Method and limits

Sort each run. Consider only tests preceding the first target occurrence. Compute failure fractions with and without each preceding test. Rank observed differences and keep unpaired evidence explicit. Use a failing history to propose two sequences differing in one exposure.

Run order is observational. Shared setup, code versions and co-occurring tests can confound associations. The proposed pair does not establish causality.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)

import test from "node:test";
import assert from "node:assert/strict";
import { example, analyze } from "./engine.mjs";
test("does not count later tests", () => {
  const x = structuredClone(example);
  let r = analyze(x);
  assert.equal(r.ranking.length, 1);
  assert.equal(r.pairs[0].control, "pay");
});
test("no unexposed run", () => {
  const x = structuredClone(example);
  x.runs = x.runs.slice(0, 2);
  assert.equal(analyze(x).ranking[0].difference, "unpaired");
});
test("ambiguous run", () => {
  const x = structuredClone(example);
  x.runs[1].position = 1;
  assert.throws(() => analyze(x), /duplicate/);
});

test("A misspelled focus excludes runs once regardless of their length", () => {
  const x = structuredClone(example);
  x.focus[0].test = "pya";
  const y = analyze(x);
  assert.equal(y.summary[0].excluded, 2);
  assert.equal(y.summary[0].observed, 0);
  assert.deepEqual(
    y.excluded.map((r) => r.run),
    ["1", "2"],
  );
});

test("an observed empty prefix is a control", () => {
  const r = analyze(example).matchedControls[0];
  assert.equal(r.passingRun, "2");
  assert.equal(r.controlPass, 1);
  assert.equal(r.controlFail, 0);
});
test("a mixed exact control calls for a new trial", () => {
  const x = structuredClone(example);
  x.runs.push({ run: "3", position: 1, test: "pay", passed: false });
  const r = analyze(x).matchedControls[0];
  assert.equal(r.failingRun, "3");
  assert.match(r.action, /mixed/);
});
test("prefix matching distinguishes names containing separators and actual sequences", () => {
  const x = structuredClone(example);
  x.runs.push(
    { run: "1", position: 0, test: "a, b", passed: true },
    { run: "2", position: -1, test: "a", passed: true },
    { run: "2", position: 0, test: "b", passed: true },
  );
  assert.equal(analyze(x).matchedControls.find((r) => r.test === "seed").action, "run control");
});

test("control sequences retain punctuation in test IDs", () => {
  const x = structuredClone(example);
  x.runs[0].test = "a, b";
  const row = analyze(x).matchedControls[0];
  assert.deepEqual(JSON.parse(row.exposedSequence), ["a, b", "pay"]);
  assert.deepEqual(JSON.parse(row.controlSequence), ["pay"]);
});

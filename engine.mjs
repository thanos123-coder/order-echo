function check(ok, msg) {
  if (!ok) throw new Error(msg);
}
function unique(rows, k) {
  let m = new Map();
  for (const r of rows) {
    let id = r[k];
    check((typeof id !== "string" || id.trim()) && !m.has(id), "Blank or duplicate " + k + " " + id);
    m.set(id, r);
  }
  return m;
}
function bucket(rows, key) {
  let m = new Map();
  for (const r of rows) {
    let k = key(r);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(r);
  }
  return m;
}
function single(a) {
  check(a.length === 1, "Supply exactly one settings row");
  return a[0];
}
function label(a) {
  return a.join(", ");
}
export const example = {
  runs: [
    { run: "1", position: 1, test: "seed", passed: true },
    { run: "1", position: 2, test: "pay", passed: false },
    { run: "2", position: 1, test: "pay", passed: true },
    { run: "2", position: 2, test: "other", passed: true },
  ],
  focus: [{ test: "pay" }],
};
export function analyze({ runs, focus }) {
  let target = single(focus).test,
    cases = [],
    excluded = [],
    exposure = new Map(),
    failures = 0;
  const observed = new Map();
  for (let [run, list] of bucket(runs, (r) => r.run)) {
    unique(list, "position");
    let seq = [...list].sort((a, b) => a.position - b.position),
      i = seq.findIndex((x) => x.test === target);
    if (i < 0) {
      excluded.push({ run, reason: "target absent" });
      continue;
    }
    let prefix = seq.slice(0, i).map((x) => x.test),
      failed = !seq[i].passed;
    if (failed) failures++;
    const fingerprint = JSON.stringify(prefix);
    if (!observed.has(fingerprint))
      observed.set(fingerprint, { passed: 0, failed: 0, passRun: "", failRun: "" });
    const evidence = observed.get(fingerprint);
    if (failed) {
      evidence.failed++;
      evidence.failRun ||= run;
    } else {
      evidence.passed++;
      evidence.passRun ||= run;
    }
    cases.push({ run, failed, prefix: label(prefix) });
    for (let test of new Set(prefix)) {
      let s = exposure.get(test) || { test, withCount: 0, failedWith: 0 };
      s.withCount++;
      if (failed) {
        s.failedWith++;
        s.witness ??= { run, prefix };
      }
      exposure.set(test, s);
    }
  }
  let ranking = [...exposure.values()].map(({ test, withCount, failedWith }) => {
    let controlCount = cases.length - withCount,
      failedWithout = failures - failedWith;
    return {
      test,
      withCount,
      failedWith,
      controlCount,
      failedWithout,
      difference: controlCount ? failedWith / withCount - failedWithout / controlCount : "unpaired",
    };
  });
  ranking.sort((a, b) => (parseFloat(b.difference) || 0) - (parseFloat(a.difference) || 0));
  let chars = 0;
  let pairs = ranking
    .filter((x) => x.difference > 0)
    .slice(0, 20)
    .map(({ test }) => {
      let { run, prefix } = exposure.get(test).witness;
      chars += prefix.reduce((n, t) => n + t.length + 3, target.length);
      check(chars < 9000000, "Prefix text too long for paired trials. Shorten labels or narrow the logs.");
      return {
        test,
        run,
        exposed: label([...prefix, target]),
        control: label([...prefix.filter((x) => x !== test), target]),
      };
    });
  return {
    summary: [{ target, observed: cases.length, failures, excluded: excluded.length }],
    excluded,
    ranking,
    pairs,
    matchedControls: pairs.map(({ test, run }) => {
      const { prefix } = exposure.get(test).witness;
      const exposed = observed.get(JSON.stringify(prefix)),
        control = observed.get(JSON.stringify(prefix.filter((t) => t !== test)));
      const action = !control
        ? "run control"
        : control.passed && control.failed
          ? "repeat mixed control"
          : !control.passed
            ? "investigate shared failure"
            : exposed.passed
              ? "repeat mixed exposure"
              : "reproduce observed difference";
      return {
        test,
        run,
        exposedSequence: JSON.stringify([...prefix, target]),
        controlSequence: JSON.stringify([...prefix.filter((t) => t !== test), target]),
        exposedPass: exposed.passed,
        exposedFail: exposed.failed,
        controlPass: control?.passed ?? 0,
        controlFail: control?.failed ?? 0,
        passingRun: control?.passRun ?? "",
        failingRun: control?.failRun ?? "",
        action,
      };
    }),
    cases,
  };
}

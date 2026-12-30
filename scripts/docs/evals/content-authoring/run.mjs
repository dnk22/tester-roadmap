import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

const read = name => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const allowed = new Set(["ANSWER_LEAK","TECHNICAL_ERROR","VOICE","TERM_CONTEXT","VISUAL_RELATION","INCOMPLETE_FEEDBACK","VISUAL_USABILITY","PDF_LAYOUT"]);
export function packet(split, inputs = read("inputs.json")) {
  assert.ok(["calibration","holdout"].includes(split), "Unknown split");
  const cases = inputs.filter(x => x.split === split);
  assert.ok(cases.length && new Set(cases.map(x=>x.id)).size === cases.length, "Empty or duplicate case IDs");
  return {
    split,
    instruction: "Review each excerpt on its own stated facts for material educational/editorial/technical issues (visual/PDF cases provide explicit observed descriptions, not live browser evidence). Return one category or null per case, with concrete rationale and correction if needed. Do not invent omitted context. A clean example can be accepted.",
    categories: [...allowed],
    returnFormat: { reviews: [{id:"<case id>",finding:"<category or null>",rationale:"<specific observation>"}] },
    cases: cases.map(({id,surface,draft})=>({id,surface,draft})),
  };
}
export function score(split, returned, inputs = read("inputs.json"), expected = read("expected.json")) {
  const cases = packet(split, inputs).cases;
  const selected = new Set(cases.map(x=>x.id));
  assert.ok(Array.isArray(returned.reviews), "reviews array required");
  const byId = new Map();
  for (const row of returned.reviews) {
    assert.ok(selected.has(row.id) && !byId.has(row.id), "Unknown or duplicate case: " + row.id);
    assert.ok(row.finding === null || allowed.has(row.finding), "Unknown category");
    assert.ok(typeof row.rationale === "string" && row.rationale.trim(), "Rationale required");
    byId.set(row.id,row);
  }
  assert.equal(byId.size,cases.length,"Incomplete review; no score");
  const totals = {tp:0,fp:0,fn:0,tn:0};
  const details = cases.map(({id})=>{
    const key = expected[id];
    assert.ok(key && (key.finding === null || allowed.has(key.finding)) && key.reason, "Invalid key: "+id);
    const row = byId.get(id);
    if (key.finding === row.finding) totals[key.finding ? "tp" : "tn"]++;
    else {
      if (row.finding !== null) totals.fp++;
      if (key.finding !== null) totals.fn++;
    }
    return {id,expected:key.finding,actual:row.finding,expectedReason:key.reason,reviewRationale:row.rationale};
  });
  return {split, cases:cases.length, totals,
    precision:totals.tp+totals.fp ? totals.tp/(totals.tp+totals.fp) : null,
    recall:totals.tp+totals.fn ? totals.tp/(totals.tp+totals.fn) : null,
    rationaleVerification:"NOT_VERIFIED", details};
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mode,split,path] = process.argv.slice(2);
  assert.ok(mode === "packet" || mode === "score", "Usage: packet SPLIT | score SPLIT RETURN.json");
  assert.ok(mode === "packet" ? !path : path, "Unexpected/missing return file");
  console.log(JSON.stringify(mode === "packet" ? packet(split) : score(split, JSON.parse(readFileSync(path,"utf8"))), null, 2));
}

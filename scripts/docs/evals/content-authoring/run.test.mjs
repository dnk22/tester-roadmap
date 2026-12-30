import assert from "node:assert/strict";
import { test } from "node:test";
import { packet, score } from "./run.mjs";
const inputs = [{id:"a",split:"calibration",surface:"lesson",draft:"a"},{id:"b",split:"calibration",surface:"lesson",draft:"b"},{id:"c",split:"holdout",surface:"lesson",draft:"c"}];
const keys = {a:{finding:"VOICE",reason:"reason"},b:{finding:null,reason:"reason"},c:{finding:"TECHNICAL_ERROR",reason:"reason"}};
const row = (id,finding) => ({id,finding,rationale:"observation"});
test("packet exposes neither key nor other split; committed corpus validates",()=>{
  const p=packet("calibration",inputs);
  assert.deepEqual(p.cases.map(x=>x.id),["a","b"]);
  assert.ok(!JSON.stringify(p).includes("expectedReason"));
  assert.equal(packet("calibration").cases.length,20);
  assert.equal(packet("holdout").cases.length,2);
});
test("score counts wrong category as both missed issue and false allegation",()=>{
  const r=score("calibration",{reviews:[row("a","TERM_CONTEXT"),row("b",null)]},inputs,keys);
  assert.deepEqual(r.totals,{tp:0,fp:1,fn:1,tn:1});
  assert.equal(r.rationaleVerification,"NOT_VERIFIED");
  const ok=score("calibration",{reviews:[row("a","VOICE"),row("b",null)]},inputs,keys);
  assert.deepEqual(ok.totals,{tp:1,fp:0,fn:0,tn:1});
});
test("reject incomplete, duplicate, unknown and rationaleless answers",()=>{
  for (const reviews of [[row("a","VOICE")],[row("a","VOICE"),row("a",null)],[row("a","VOICE"),row("c",null)],[row("a","WRONG"),row("b",null)],[row("a","VOICE"),{id:"b",finding:null,rationale:""}]])
    assert.throws(()=>score("calibration",{reviews},inputs,keys));
});

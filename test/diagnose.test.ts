import assert from "node:assert/strict";
import { test } from "node:test";
import { diagnose } from "../src/diagnose.js";

// Made-up responses, so the tests need no network or API key.
const tx = (err: unknown, logMessages: string[] = []) =>
  ({ meta: { err, fee: 5000, logMessages } });

test("success", () => {
  const result = diagnose(tx(null));
  assert.equal(result.status, "SUCCESS");
  assert.equal(result.feeSol, 0.000005);
});

test("insufficient funds is found in the logs", () => {
  const result = diagnose(tx({ InstructionError: [0, { Custom: 1 }] },
    ["Transfer: insufficient lamports 10, need 20"]));
  assert.equal(result.status, "FAILED");
  assert.match(result.nextSteps[0], /balance/);
});

test("unknown custom error", () => {
  const result = diagnose(tx({ InstructionError: [0, { Custom: 42 }] }));
  assert.match(result.nextSteps[0], /failing program/);
});

test("missing transaction is not called failed", () => {
  assert.equal(diagnose(null).status, "NOT FOUND");
});

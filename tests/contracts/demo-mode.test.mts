import { strict as assert } from "node:assert";
import { test } from "node:test";
import { isLocalDemoEnabled } from "../../src/config/demo.ts";

test("la demo requiere activación explícita y entorno local", () => {
  assert.equal(isLocalDemoEnabled("local", "true"), true);
  for (const env of ["production", "staging", undefined, ""]) {
    assert.equal(isLocalDemoEnabled(env, "true"), false);
  }
  for (const flag of ["false", undefined, "", "1"]) {
    assert.equal(isLocalDemoEnabled("local", flag), false);
  }
});

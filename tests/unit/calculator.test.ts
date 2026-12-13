import assert from "node:assert/strict";
import test from "node:test";
import { calculate, initialCalc, solveTVM } from "../../lib/calculator.ts";

test("the keypad evaluates each operation immediately", () => {
  const result = ["2", "+", "3", "×", "4", "="].reduce(calculate, initialCalc);
  assert.equal(result.display, "20");
});

test("future value compounds a deposit and handles zero interest", () => {
  const inputs = { N: "2", "I/Y": "10", PV: "-100", PMT: "0", FV: "" };
  assert.ok(Math.abs(solveTVM(inputs, "FV") - 121) < 1e-9);
  assert.equal(solveTVM({ ...inputs, "I/Y": "0", PMT: "-10" }, "FV"), 120);
});

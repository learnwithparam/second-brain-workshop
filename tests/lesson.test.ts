// The README is the lesson page. It must open with the hook heading and keep all five parts.
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
// @ts-expect-error plain JavaScript file shared with the teach repo
import { HOOK_HEADING, PARTS, shapeProblems } from "../scripts/learner-clarity.mjs";

const readme = readFileSync(join(import.meta.dir, "../README.md"), "utf-8");

test("the README has the hook heading and no shape problems", () => {
  expect(readme).toContain(HOOK_HEADING);
  expect(shapeProblems(readme)).toEqual([]);
});

test("a page missing a part fails", () => {
  for (const part of PARTS) {
    const broken = readme.replace(`## ${part}`, "## Something else");
    expect(shapeProblems(broken).length).toBeGreaterThan(0);
  }
});

test("a step with no Fix line fails", () => {
  const broken = readme.replace("**Fix if stuck:** run `bun --version`. Use Bun 1.3 or a newer one.", "");
  expect(shapeProblems(broken).some((p: string) => p.includes("Fix if stuck"))).toBe(true);
});

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { run } from "../src/index.js";

function makeTempRepo() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "repo-safety-checker-"));

  fs.writeFileSync(path.join(temp, "README.md"), "# Test repo\n");
  fs.writeFileSync(path.join(temp, "LICENSE"), "MIT\n");
  fs.writeFileSync(
    path.join(temp, ".gitignore"),
    [".env", ".env.*", "*.pem", "*.key", "*.p12", "*.sqlite", "*.db", "node_modules/", ".DS_Store"].join("\n"),
  );
  fs.writeFileSync(path.join(temp, "safe.js"), "console.log('hello');\n");

  return temp;
}

function testCleanRepo() {
  const repo = makeTempRepo();
  const report = run(repo);

  assert.equal(report.warnings.length, 0);
}

function testRiskyFile() {
  const repo = makeTempRepo();
  fs.writeFileSync(path.join(repo, ".env"), "EXAMPLE_ONLY=true\n");

  const report = run(repo);

  assert.ok(report.warnings.some((warning) => warning.includes("Risky file detected")));
}

function testSecretLikeText() {
  const repo = makeTempRepo();
  fs.writeFileSync(path.join(repo, "config.js"), "const API_KEY = 'EXAMPLE_DO_NOT_USE';\n");

  const report = run(repo);

  assert.ok(report.warnings.some((warning) => warning.includes("Possible secret-like text")));
}

testCleanRepo();
testRiskyFile();
testSecretLikeText();

console.log("All tests passed.");

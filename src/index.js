#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import {
  ignoredDirectories,
  recommendedGitignoreEntries,
  riskyFilePatterns,
  secretLikePattern,
} from "./rules.js";
import { pathToFileURL } from "node:url";

const targetPath = process.argv[2] || ".";

function exists(filePath) {
  return fs.existsSync(filePath);
}

function isTextFile(filePath) {
  const textExtensions = new Set([
    ".js",
    ".ts",
    ".jsx",
    ".tsx",
    ".json",
    ".md",
    ".txt",
    ".yml",
    ".yaml",
    ".env",
    ".example",
    ".toml",
    ".ini",
    ".conf",
    ".py",
    ".rb",
    ".go",
    ".rs",
    ".java",
    ".php",
    ".sh",
    ".css",
    ".html",
  ]);

  const ext = path.extname(filePath).toLowerCase();
  const base = path.basename(filePath).toLowerCase();

  return textExtensions.has(ext) || base.startsWith(".env") || base === "dockerfile";
}

function walkDirectory(root, current = root, results = []) {
  const entries = fs.readdirSync(current, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(current, entry.name);
    const relativePath = path.relative(root, fullPath);

    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) {
        walkDirectory(root, fullPath, results);
      }
      continue;
    }

    if (entry.isFile()) {
      results.push({ fullPath, relativePath, name: entry.name });
    }
  }

  return results;
}

function readSmallTextFile(filePath) {
  const maxBytes = 200_000;
  const stats = fs.statSync(filePath);

  if (stats.size > maxBytes || !isTextFile(filePath)) {
    return null;
  }

  try {
    return fs.readFileSync(filePath, "utf8");
  } catch {
    return null;
  }
}

function checkRequiredFiles(root) {
  const warnings = [];
  const oks = [];

  const readmeExists = ["README.md", "readme.md"].some((file) =>
    exists(path.join(root, file)),
  );
  const licenseExists = ["LICENSE", "LICENSE.md", "license"].some((file) =>
    exists(path.join(root, file)),
  );
  const gitignorePath = path.join(root, ".gitignore");

  if (readmeExists) {
    oks.push("README.md found");
  } else {
    warnings.push("README.md is missing");
  }

  if (licenseExists) {
    oks.push("LICENSE found");
  } else {
    warnings.push("LICENSE is missing");
  }

  if (exists(gitignorePath)) {
    oks.push(".gitignore found");

    const gitignore = fs.readFileSync(gitignorePath, "utf8");
    for (const entry of recommendedGitignoreEntries) {
      if (!gitignore.includes(entry)) {
        warnings.push(`.gitignore is missing recommended entry: ${entry}`);
      }
    }
  } else {
    warnings.push(".gitignore is missing");
  }

  return { oks, warnings };
}

function checkRiskyFiles(files) {
  const warnings = [];

  for (const file of files) {
    if (riskyFilePatterns.some((pattern) => pattern.test(file.name))) {
      warnings.push(`Risky file detected: ${file.relativePath}`);
    }
  }

  return warnings;
}

function checkSecretLikeText(files) {
  const warnings = [];

  for (const file of files) {
    const text = readSmallTextFile(file.fullPath);
    if (text === null) {
      continue;
    }

    const lines = text.split(/\r?\n/);
    lines.forEach((line, index) => {
      const match = line.match(secretLikePattern);
      if (match) {
        warnings.push(
          `Possible secret-like text in ${file.relativePath}:${index + 1} (${match[1]})`,
        );
      }
    });
  }

  return warnings;
}

function run(rootInput) {
  const root = path.resolve(rootInput);

  if (!exists(root)) {
    throw new Error(`Path does not exist: ${root}`);
  }

  if (!fs.statSync(root).isDirectory()) {
    throw new Error(`Path is not a directory: ${root}`);
  }

  const files = walkDirectory(root);
  const required = checkRequiredFiles(root);
  const riskyFiles = checkRiskyFiles(files);
  const secretLikeText = checkSecretLikeText(files);

  return {
    root,
    oks: required.oks,
    warnings: [...required.warnings, ...riskyFiles, ...secretLikeText],
  };
}

function printReport(report) {
  console.log("Repo Safety Checker");
  console.log("");

  for (const ok of report.oks) {
    console.log(`[OK] ${ok}`);
  }

  for (const warning of report.warnings) {
    console.log(`[WARN] ${warning}`);
  }

  console.log("");

  if (report.warnings.length === 0) {
    console.log("Result: no warnings found.");
  } else {
    console.log("Result: review warnings before publishing.");
  }
}

function main() {
  try {
    const report = run(targetPath);
    printReport(report);

    if (report.warnings.length > 0) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(`[ERROR] ${error.message}`);
    process.exitCode = 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}

export { run };

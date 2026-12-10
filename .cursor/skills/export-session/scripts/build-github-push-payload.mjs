import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.argv[2] || process.cwd();
const out = process.argv[3];
if (!out) {
  console.error("usage: node build-github-push-payload.mjs <root> <out.json>");
  process.exit(1);
}

function listFiles(rel) {
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) return [];
  if (fs.statSync(abs).isFile()) return [rel];
  const out = [];
  for (const ent of fs.readdirSync(abs, { withFileTypes: true })) {
    out.push(...listFiles(path.join(rel, ent.name).replace(/\\/g, "/")));
  }
  return out;
}

const list = execSync("git status --porcelain", { cwd: root, encoding: "utf8" })
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((line) => line.slice(3).replace(/\\/g, "/").trim());

const relFiles = [...new Set(list.flatMap((p) => listFiles(p)))];

const files = [];
for (const rel of relFiles) {
  const abs = path.join(root, rel);
  files.push({ path: rel, content: fs.readFileSync(abs, "utf8") });
}

const payload = {
  owner: "Iuriaraujocs",
  repo: "contracts-connected",
  branch: "main",
  message:
    "feat: product-flow lifecycle, agents, demand-flow updates, and session exports",
  files,
};

fs.writeFileSync(out, JSON.stringify(payload));
console.log(JSON.stringify({ files: files.length, bytes: fs.statSync(out).size, out }));
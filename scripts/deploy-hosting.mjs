import { spawnSync } from "node:child_process";
import path from "node:path";

const firebaseJs = path.join(
  process.env.LOCALAPPDATA ?? "",
  "firebase-cli",
  "npm",
  "node_modules",
  "firebase-tools",
  "lib",
  "bin",
  "firebase.js",
);

const result = spawnSync(process.execPath, [firebaseJs, "deploy", "--only", "hosting", "--project", "pfsahayak"], {
  stdio: "inherit",
  shell: false,
});

process.exit(result.status ?? 1);

import { $ } from "bun";
import path from "node:path";
import { tmpdir } from "node:os";

for (const packageName of ["shared", "core"]) {
  const packagePath = `packages/${packageName}`;
  await $`bun x tsc --project ${packagePath}/tsconfig.build.json --outdir ${packagePath}/dist`;
  await $`bun x tsc-esm-fix --tsconfig ${packagePath}/tsconfig.build.json`;
}

const outputPath = path.join(tmpdir(), "vot-js-playwright-ext.js");
const result = await Bun.build({
  entrypoints: ["./tests/playwright/ext-entry.ts"],
  target: "browser",
  format: "iife",
  write: false,
});

if (!result.success) {
  console.error(result.logs);
  process.exit(1);
}

await Bun.write(outputPath, result.outputs[0]);

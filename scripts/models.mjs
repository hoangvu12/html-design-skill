#!/usr/bin/env node
/**
 * Lists the models this Google account can actually call, best-for-UI first.
 * The catalogue reflects the account's Code Assist tier — a paid tier returns
 * a longer list. The first entry is what generate.mjs picks by default.
 */

import { listModels } from "./lib/antigravity.mjs";

try {
  const models = await listModels();
  if (!models.length) {
    console.log("No callable models returned for this account.");
    process.exit(1);
  }

  const pad = Math.max(...models.map((m) => m.id.length));
  console.log(`${models.length} model(s) available — default is the first:\n`);

  for (const [i, m] of models.entries()) {
    const quota =
      typeof m.quota === "number"
        ? `  quota ${Math.round(m.quota * 100)}%`
        : "";
    const marker = i === 0 ? "*" : " ";
    console.log(`${marker} ${m.id.padEnd(pad)}  ${m.displayName}${quota}`);
  }

  console.log(`\nUse a specific one:  node scripts/generate.mjs --model <id> "..."`);
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

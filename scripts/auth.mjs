#!/usr/bin/env node
/**
 * One-time sign-in. Opens a browser, captures the OAuth redirect on a local
 * loopback server, and stores the refresh token in ~/.html-design/config.json.
 */

import { login, writeConfig, readConfig, CONFIG_PATH } from "./lib/antigravity.mjs";

const args = process.argv.slice(2);

if (args.includes("--status")) {
  const cfg = await readConfig();
  if (cfg.refreshToken) {
    console.log(`Signed in. Credentials: ${CONFIG_PATH}`);
    if (cfg.project) console.log(`Code Assist project: ${cfg.project}`);
  } else {
    console.log("Not signed in. Run: node scripts/auth.mjs");
    process.exitCode = 1;
  }
  process.exit();
}

try {
  const refreshToken = await login();
  // Drop any cached access token / project from a previous account.
  await writeConfig({
    refreshToken,
    accessToken: undefined,
    accessTokenExpiresAt: undefined,
    project: undefined,
  });
  console.log(`\nSigned in. Credentials saved to ${CONFIG_PATH}`);
  console.log("Next: node scripts/models.mjs");
} catch (err) {
  console.error(`\nSign-in failed: ${err.message}`);
  process.exit(1);
}

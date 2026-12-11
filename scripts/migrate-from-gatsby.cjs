#!/usr/bin/env node
// Keep the existing command working while loading the ESM implementation.
import('./migrate-from-gatsby.mjs').catch(error => {
  process.stderr.write(`Fatal Error: ${error.stack ?? error}\n`);
  process.exitCode = 1;
});

#!/usr/bin/env tsx
const [cmd, ...rest] = process.argv.slice(2);

async function main() {
  if (cmd === "init" || !cmd) {
    process.argv = [process.argv[0], process.argv[1], ...rest];
    await import("./init.js");
    return;
  }
  if (cmd === "hub") {
    const hub = await import("../../hub/src/index.js").catch(() => null);
    if (!hub) {
      console.log("Run: yarn workspace @obs/hub start");
      process.exit(0);
    }
    return;
  }
  console.log("Usage: obs init [--preset express|electron|docker] [--smart]");
  console.log("       yarn hub   # start @obs/hub");
}

main();

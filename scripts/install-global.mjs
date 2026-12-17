import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fs.realpathSync.native(fileURLToPath(new URL("../", import.meta.url)));
const target = path.join(os.homedir(), ".gemini", "config", "plugins", "codex-supervisor");

function install(uninstall) {
  const entry = fs.lstatSync(target, { throwIfNoEntry: false });
  if (entry) {
    // Never replace a copied plugin, a broken link, or another checkout.
    if (!entry.isSymbolicLink() || !fs.existsSync(target) ||
        path.relative(root, fs.realpathSync.native(target)) !== "") {
      throw new Error(`Existing plugin at ${target} does not link to ${root}. Move it aside first.`);
    }
    if (uninstall) {
      fs.unlinkSync(target);
      console.log(`Removed plugin link ${target}`);
    } else {
      console.log(`Plugin already linked at ${target}`);
    }
    return;
  }
  if (uninstall) {
    console.log(`No plugin link at ${target}`);
    return;
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.symlinkSync(root, target, process.platform === "win32" ? "junction" : "dir");
  console.log(`Linked ${target} -> ${root}\nReload Antigravity to discover Codex Supervisor.`);
}

try {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 1 || args[0] !== "--uninstall")) {
    throw new Error("Usage: node scripts/install-global.mjs [--uninstall]");
  }
  install(args[0] === "--uninstall");
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}

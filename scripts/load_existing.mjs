import { readFile } from "node:fs/promises";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

export async function loadExistingData() {
  const source = await readFile(path.join(ROOT, "history_data.js"), "utf8");
  const sandbox = {};
  vm.createContext(sandbox);
  const wrapped =
    source +
    "\n;globalThis.__RESULT__ = { SPHERE_META, REGION_META, HISTORY_REGIONS, ERA_NOTES, TIMELINE_EVENTS, TIMELINE_ERAS };";
  vm.runInContext(wrapped, sandbox, { filename: "history_data.js" });
  return sandbox.__RESULT__;
}

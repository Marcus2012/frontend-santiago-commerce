import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const entries = {
  next: "next/dist/bin/next",
  worker: "@opennextjs/cloudflare/dist/cli/index.js",
  playwright: "@playwright/test/cli.js",
};
const [tool, ...args] = process.argv.slice(2);
if (!Object.hasOwn(entries, tool ?? "")) throw new Error("Herramienta no admitida.");
const temporary = path.join(root, ".cache", "tmp");
mkdirSync(temporary, { recursive: true });
const child = spawn(process.execPath, [path.join(root, "node_modules", entries[tool]), ...args], {
  cwd: root,
  stdio: "inherit",
  windowsHide: true,
  env: {
    ...process.env,
    NEXT_TELEMETRY_DISABLED: "1",
    WRANGLER_SEND_METRICS: "false",
    WRANGLER_HIDE_BANNER: "true",
    WRANGLER_LOG_PATH: path.join(root, ".cache", "wrangler-logs"),
    XDG_CONFIG_HOME: path.join(root, ".cache", "cloudflare"),
    PLAYWRIGHT_BROWSERS_PATH: path.join(root, ".cache", "ms-playwright"),
    npm_config_cache: path.join(root, ".cache", "npm"),
    TMP: temporary,
    TEMP: temporary,
  },
});
child.on("error", () => { console.error("No se pudo iniciar la herramienta local."); process.exitCode = 1; });
child.on("exit", code => { process.exitCode = code ?? 1; });
process.on("SIGINT", () => child.kill("SIGINT"));
process.on("SIGTERM", () => child.kill("SIGTERM"));

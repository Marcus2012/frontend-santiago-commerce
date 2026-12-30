import { cpSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Next standalone does not copy public/ or .next/static automatically.
// Stage them inside the build so fixtures exercise hydrated pages and real assets.
const standalone = new URL("../.next/standalone/", import.meta.url);
const server = new URL("server.js", standalone);
if (!existsSync(server)) {
  throw new Error("Ejecuta npm.cmd run build antes de las pruebas con fixtures.");
}
for (const [source, destination] of [
  ["../public/", "public/"],
  ["../.next/static/", ".next/static/"],
]) {
  cpSync(
    fileURLToPath(new URL(source, import.meta.url)),
    fileURLToPath(new URL(destination, standalone)),
    { recursive: true },
  );
}
await import(server.href);

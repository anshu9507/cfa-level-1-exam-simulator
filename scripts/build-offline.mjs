import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { build } from "esbuild";
import postcss from "postcss";
import tailwindcss from "@tailwindcss/postcss";

const cssPath = resolve("app/globals.css");
const globalStyles = await readFile(cssPath, "utf8");
const simulatorStyles = await readFile("app/simulator.css", "utf8");
const styles = await postcss([tailwindcss()]).process(globalStyles, { from: cssPath });

const bundle = await build({
  entryPoints: ["offline/main.tsx"],
  bundle: true,
  write: false,
  minify: true,
  legalComments: "inline",
  platform: "browser",
  format: "iife",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
});

// Escape HTML end tags even if future question text mentions script elements.
const script = bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Level I Exam Lab</title>
  <style>${styles.css}\n${simulatorStyles}</style>
</head>
<body>
  <div id="root"></div>
  <script>${script}</script>
</body>
</html>`;

await mkdir("dist", { recursive: true });
await writeFile("dist/exam-lab.html", html);
console.log("Created dist/exam-lab.html");

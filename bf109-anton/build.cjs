// Bundle the viewer into a self-contained HTML file for local use.
const { readFileSync, writeFileSync } = require("node:fs");
const { dirname, join } = require("node:path");
const esbuild = require("esbuild");
const threeRoot = dirname(dirname(require.resolve("three")));
const license = readFileSync(join(threeRoot, "LICENSE"), "utf8");
const { outputFiles } = esbuild.buildSync({
  entryPoints: ["main.js"],
  bundle: true,
  minify: true,
  write: false,
  nodePaths: [dirname(threeRoot)],
  format: "iife",
  target: "es2020",
});
const js = outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
writeFileSync("viewer.min.js", `/*! Three.js\n${license}*/\n${js}`);
const html = readFileSync("index.html", "utf8")
  .replace("../cube.svg", "data:,")
  .replace(
    /<script src="viewer\.min\.js"[^>]*><\/script>/,
    () => `<!-- Three.js\n${license}-->\n<script>${js}</script>`,
  );
if (!html.includes(js)) throw new Error("Missing script tag");
writeFileSync("Bf109-A.html", html);

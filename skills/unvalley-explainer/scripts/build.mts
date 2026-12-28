// Turns a content file (the header and body of an explainer, see
// references/parts.md) into one HTML page that needs nothing else: the
// stylesheet, the font, the script and local images all go inside it.
//
//   node build.mts <content.html> [out.html] [--lang ja|en]
//
// It also checks what a glance at the page can miss. An error stops the
// build; a warning does not.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { parseArgs } from "node:util";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    lang: { type: "string" },
    help: { type: "boolean", short: "h" },
  },
});
const [contentPath, outArg] = positionals;
if (values.help || !contentPath) {
  console.log(
    "Usage: node build.mts <content.html> [out.html] [--lang ja|en]\n" +
      "Writes index.html beside the content file unless out.html is given.",
  );
  process.exit(values.help ? 0 : 1);
}
const outPath = resolve(outArg ?? join(dirname(contentPath), "index.html"));
if (outPath === resolve(contentPath)) {
  console.error("error: the page would overwrite its own content file");
  process.exit(1);
}

const asset = (name: string) => join(import.meta.dirname, "../assets", name);
const base64 = (path: string) => readFileSync(path).toString("base64");

const content = readFileSync(contentPath, "utf8").trim();
const errors: string[] = [];
const warnings: string[] = [];

// Checks read the markup alone, without comments, scripts and styles.
const markup = content
  .replace(/<!--[\s\S]*?-->/g, "")
  .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "");
const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
const attribute = (tag: string, name: string) =>
  tag.match(new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)')`))?.slice(1).find(
    (value) => value !== undefined,
  );

// ---- Structure ----

const titles = [...markup.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];
if (titles.length !== 1 || !/^\s*<header\b/.test(markup)) {
  errors.push("start the content with one <header> that holds the only <h1>");
}
const title = textOf(titles[0]?.[1] ?? "");
if (/<h[4-6]\b/.test(markup)) {
  errors.push("h4 and deeper have no style: use h2 for a section, h3 for a point");
}

const ids = [...markup.matchAll(/\sid="([^"]*)"/g)].map(([, id]) => id);
for (const id of new Set(ids.filter((id, index) => ids.indexOf(id) !== index))) {
  errors.push(`id "${id}" is used twice`);
}

// ---- What a reader who cannot see or cannot load would miss ----

for (const [tag] of markup.matchAll(/<img\b[^>]*>/g)) {
  if (attribute(tag, "alt") === undefined) errors.push(`no alt: ${tag}`);
}
for (const [tag] of markup.matchAll(/<svg\b[^>]*>/g)) {
  const named = attribute(tag, "role") === "img" && attribute(tag, "aria-label");
  if (!named && attribute(tag, "aria-hidden") === undefined) {
    errors.push(`give the drawing role="img" and an aria-label: ${tag}`);
  }
}
const loads = [
  /<(?:script|img|iframe|video|audio|source|embed)\b[^>]*\ssrc=["'](?:https?:)?\/\/[^>]*>/g,
  /<link\b[^>]*>/g,
  /@import\b[^;]*;/g,
  /url\(\s*["']?(?:https?:)?\/\/[^)]*\)/g,
];
for (const [found] of loads.flatMap((load) => [...content.matchAll(load)])) {
  errors.push(`the page must load nothing from elsewhere: ${found}`);
}

// ---- Colours written by hand look right in one theme only ----

const styles = [
  ...[...content.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(([, css]) => css),
  ...[...markup.matchAll(/\sstyle="([^"]*)"/g)].map(([, css]) => css),
];
for (const [found] of styles.flatMap((css) => [
  ...css.matchAll(/#[\da-f]{3,8}\b|\b(?:rgb|hsl|oklch|oklab|lab|lch)a?\([^)]*\)/gi),
])) {
  warnings.push(`colour ${found}: use a token or a tone class, so it works in both themes`);
}
for (const [found, value] of markup.matchAll(/\s(?:fill|stroke)="([^"]*)"/g)) {
  if (!/^(?:none|currentColor|inherit|transparent|context-\w+|var\(.*\)|url\(#.*\))$/.test(value)) {
    warnings.push(`${found.trim()}: use a class of .diagram, so it works in both themes`);
  }
}

// ---- The page ----

const mimeTypes: Record<string, string> = {
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};
const withImages = content.replace(
  /(<img\b[^>]*\ssrc=")(?!data:|(?:https?:)?\/\/)([^"]+)"/g,
  (whole, before: string, src: string) => {
    const path = resolve(dirname(contentPath), decodeURI(src));
    const type = mimeTypes[extname(path).toLowerCase()];
    if (!type || !existsSync(path)) {
      errors.push(`image not found, or not of a known type: ${src}`);
      return whole;
    }
    return `${before}data:${type};base64,${base64(path)}"`;
  },
);

// Sections get ids from their names, letters of any script kept, so each
// can be linked to.
const used = new Set(ids);
const withIds = withImages.replace(
  /<h2>([\s\S]*?)<\/h2>/g,
  (_, name: string) => {
    const slug =
      textOf(name)
        .toLowerCase()
        .replace(/&\w+;/g, "")
        .replace(/[^\p{L}\p{N}\s-]/gu, "")
        .trim()
        .replace(/\s+/g, "-") || "section";
    let id = slug;
    for (let count = 1; used.has(id); count++) id = `${slug}-${count}`;
    used.add(id);
    return `<h2 id="${id}">${name}</h2>`;
  },
);
const body = withIds.replace(
  /<a (?![^>]*\btarget=)(?=[^>]*\bhref="https?:)/g,
  '<a target="_blank" rel="noopener noreferrer" ',
);

for (const warning of warnings) console.error(`warning: ${warning}`);
if (errors.length > 0) {
  for (const error of errors) console.error(`error: ${error}`);
  process.exit(1);
}

const lang = values.lang ?? (/[\p{sc=Hiragana}\p{sc=Katakana}]/u.test(markup) ? "ja" : "en");
const themeName = lang === "ja" ? "テーマ" : "Theme";
const firstParagraph = markup.match(/<\/header>[\s\S]*?<p\b[^>]*>([\s\S]*?)<\/p>/)?.[1];
const description = textOf(firstParagraph ?? "")
  .slice(0, 160)
  .replace(/&\w*$/, "")
  .replaceAll('"', "&quot;");
const css = readFileSync(asset("page.css"), "utf8").replace(
  "inter-latin.woff2",
  `data:font/woff2;base64,${base64(asset("inter-latin.woff2"))}`,
);

const themes = ["system", "light", "dark"]
  .map((name) => `<label lang="en"><input type="radio" name="theme" value="${name}">${name}</label>`)
  .join("");

writeFileSync(
  outPath,
  `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<script>try{const t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}</script>
<style>
${css}</style>
</head>
<body>
<div class="page">
<div class="bar"><details class="theme"><summary><span class="hidden">${themeName}: </span><span lang="en">system</span><svg aria-hidden="true" viewBox="0 0 10 10"><path d="M2 3.75 5 6.75 8 3.75" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg></summary><fieldset><legend>${themeName}</legend>${themes}</fieldset></details></div>
<main><article>
${body}
</article></main>
</div>
<script type="module">
${readFileSync(asset("page.js"), "utf8")}</script>
</body>
</html>
`,
);
console.log(outPath);

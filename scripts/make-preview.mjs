// Builds a self-contained static copy of the site in ./preview that works from
// any folder (used for the shareable preview link). Not needed for the real site.
//   npm run preview:build
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const P = "/__ASSET__";
// The preview is a static copy in demo mode: server API routes can't be part of it.
fs.renameSync("src/app/api", ".api-aside");
try {
  execSync("rm -rf out preview && npx next build", { stdio: "inherit", env: { ...process.env, STATIC_EXPORT: "1", PREVIEW_ASSET_PREFIX: P, NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "", SUPABASE_URL: "", SUPABASE_ANON_KEY: "", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "", SUPABASE_PUBLISHABLE_KEY: "" } });
} finally {
  fs.renameSync(".api-aside", "src/app/api");
}
fs.cpSync("out", "preview", { recursive: true });
// The preview host reserves names starting with "_", so serve Next's files from "nx/"
fs.renameSync("preview/_next", "preview/nx");

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk("preview");

// JS: compute the asset base at runtime from the webpack runtime script's own URL
const runtimeBase = `(function(){var s=document.querySelector('script[src*="/static/chunks/webpack-"]');return s?s.src.replace(/static\\/chunks\\/webpack-[^/]*$/,""):"nx/"})()`;
for (const f of files.filter((f) => f.endsWith(".js"))) {
  let s = fs.readFileSync(f, "utf8");
  if (!s.includes(P) && !s.includes("\uFFFD")) continue;
  // the preview host rejects raw U+FFFD characters; use the equivalent JS escape
  s = s.replace(/\uFFFD/g, "\\ufffd");
  s = s.replace(/"\/__ASSET__\/_next\/"/g, runtimeBase).replace(/\/__ASSET__\/_next\//g, "nx/");
  fs.writeFileSync(f, s);
}

const interceptor = (prefix) => `<script>(function(){var B=new URL(${JSON.stringify(prefix || "./")},location.href).href;window.__previewBase=B;document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href^="/"]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey)return;e.preventDefault();var u=new URL(a.getAttribute("href"),"http://x");var p=u.pathname.replace(/^\\//,"");if(p===""||p.slice(-1)==="/")p+="index.html";location.href=B+p+u.search+u.hash;},true);})();</script>`;

for (const f of files.filter((f) => f.endsWith(".html") || f.endsWith(".txt"))) {
  const depth = path.relative("preview", path.dirname(f)).split(path.sep).filter(Boolean).length;
  const prefix = "../".repeat(depth);
  let s = fs.readFileSync(f, "utf8");
  s = s.replace(/\/__ASSET__\/_next\//g, `${prefix}nx/`).replace(/\/__ASSET__/g, prefix ? prefix.slice(0, -1) : ".");
  if (f.endsWith(".html")) {
    s = s.replace(/href="\/([^"]*)"/g, (m, p) => {
      const [pathPart, rest = ""] = p.split(/(?=[?#])/);
      const target = pathPart === "" || pathPart.endsWith("/") ? `${pathPart}index.html` : pathPart;
      return `href="${prefix}${target}${p.slice(pathPart.length)}"`;
    });
    s = s.replace("<head>", `<head>${interceptor(prefix)}`);
  }
  fs.writeFileSync(f, s);
}
console.log("Preview ready in ./preview (" + files.length + " files)");

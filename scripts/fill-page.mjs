// Writes the stable release (version, date, size, links) from
// assets/data.json into index.html, so that they are there before site.js
// has read them, and without JavaScript. Run by .github/workflows/pages.yml
// on the copy that is published; the page in the repository stays as it is.
import { readFileSync, writeFileSync } from "node:fs";

const data = JSON.parse(readFileSync("assets/data.json", "utf8"));
const stable = data.releases["Amiga500/Onion"]
  .filter((r) => !r.draft && !r.prerelease)
  .sort((a, b) => new Date(b.published_at) - new Date(a.published_at))[0];
const version = /v(\d+\.\d+\.\d+)/.exec(stable.tag_name)[1];
// The full package, never a small update: as zipAsset() in site.js
const zip = stable.assets.find((a) => /^RedOnion-v.*\.zip$/.test(a.name));
const day = new Date(stable.published_at).toLocaleDateString("en-GB",
  { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

let page = readFileSync("index.html", "utf8");
function put(what, re, to) {
  if (page.split(re).length !== 2) throw new Error("index.html: " + what + " not found once");
  page = page.replace(re, () => to);
}
put("version", /<span id="stable-version"><\/span>/, `<span id="stable-version">${version}</span>`);
put("date", /<span id="stable-date">&nbsp;<\/span>/, `<span id="stable-date">Published ${day}</span>`);
put("notes", /id="stable-notes" href="[^"]*"/, `id="stable-notes" href="${esc(stable.html_url)}"`);
if (zip) {
  put("size", /<small id="stable-meta">ZIP<\/small>/, `<small id="stable-meta">ZIP &middot; ${(zip.size / 1048576).toFixed(0)} MB</small>`);
  put("download", /id="stable-zip" href="[^"]*"/, `id="stable-zip" href="${esc(zip.browser_download_url)}"`);
}
writeFileSync("index.html", page);

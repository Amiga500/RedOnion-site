// Writes the data the site shows (releases, download counts, open issues
// and pull requests) as JSON on stdout. Run by .github/workflows/pages.yml
// every 15 minutes with the workflow's token, so visitors read assets/data.json
// from the site itself instead of the GitHub API (60 requests an hour per
// visitor without a token). site.js falls back to the API when the file is
// missing, for example when the page is opened from a local copy.
const TOKEN = process.env.GITHUB_TOKEN || "";
const MAIN = "Amiga500/Onion";
const REPOS = [MAIN, "Amiga500/RedOnion-testers", "Amiga500/RedOnion-cores"];

async function get(url) {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "redonion-site-data" };
  if (TOKEN) headers.Authorization = "Bearer " + TOKEN;
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(url + ": " + r.status);
  return r.json();
}

// Only the fields site.js uses.
function release(r) {
  return {
    tag_name: r.tag_name,
    html_url: r.html_url,
    published_at: r.published_at,
    prerelease: r.prerelease,
    draft: r.draft,
    assets: r.assets.map((a) => ({
      name: a.name,
      size: a.size,
      download_count: a.download_count,
      browser_download_url: a.browser_download_url,
    })),
  };
}

async function search(kind) {
  const q = encodeURIComponent("repo:" + MAIN + " is:open is:" + kind);
  const res = await get("https://api.github.com/search/issues?q=" + q + "&sort=created&order=desc&per_page=5");
  return {
    total_count: res.total_count,
    items: res.items.map((i) => ({ html_url: i.html_url, number: i.number, title: i.title })),
  };
}

const data = { generated: new Date().toISOString(), releases: {}, search: {} };
for (const repo of REPOS) {
  data.releases[repo] = (await get("https://api.github.com/repos/" + repo + "/releases?per_page=100")).map(release);
}
data.search.issue = await search("issue");
data.search.pr = await search("pr");
process.stdout.write(JSON.stringify(data));

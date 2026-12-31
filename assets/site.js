// Download cards and counters, from assets/data.json (refreshed every 15 minutes
// by the Pages workflow) or, when it is missing, from the GitHub API
// (no token: 60 requests an hour per visitor, this page makes 3, plus
// 2 to the search API, which allows 10 a minute).
// The OTA application downloads the same release zips, so the counts
// include updates made on the device.
(function () {
  "use strict";

  var API = "https://api.github.com/repos/";
  var MAIN = "Amiga500/Onion";
  var TESTERS = "Amiga500/RedOnion-testers";
  var CORES = "Amiga500/RedOnion-cores";
  var THEMES_INDEX = "https://raw.githubusercontent.com/Amiga500/RedOnion-themes/main/themes.json";

  // Answers kept for 10 minutes in sessionStorage: moving between pages
  // does not spend the hourly API limit again.
  function getJSON(url) {
    var key = "ro:" + url, cached = null;
    try { cached = JSON.parse(sessionStorage.getItem(key)); } catch (e) {}
    if (cached && Date.now() - cached.t < 600000) return Promise.resolve(cached.d);
    return fetch(url, { headers: { Accept: "application/vnd.github+json" } }).then(function (r) {
      if (!r.ok) throw new Error(url + ": " + r.status);
      return r.json();
    }).then(function (data) {
      try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: data })); } catch (e) {}
      return data;
    });
  }

  // assets/data.json, written every 15 minutes by the Pages workflow
  // (scripts/build-data.mjs): no API limit for visitors. Missing (a local
  // copy, or before the first run): the API is asked directly.
  var DATA = fetch("assets/data.json", { cache: "no-cache" }).then(function (r) {
    return r.ok ? r.json() : null;
  }).catch(function () { return null; });

  function releases(repo) {
    return DATA.then(function (d) {
      if (d && d.releases && d.releases[repo]) return d.releases[repo];
      return getJSON(API + repo + "/releases?per_page=100");
    }).then(function (list) {
      // Newest first by publication date: the API order is by creation
      // date, which is the same for every release in RedOnion-testers.
      return list.filter(function (r) { return !r.draft; }).sort(function (a, b) {
        return new Date(b.published_at) - new Date(a.published_at);
      });
    });
  }

  // Only the zip packages count (not ota_update.sh or other files).
  function downloads(release) {
    return release.assets.reduce(function (sum, a) {
      return /\.zip$/.test(a.name) ? sum + a.download_count : sum;
    }, 0);
  }

  function total(list) {
    return list.reduce(function (sum, r) { return sum + downloads(r); }, 0);
  }

  function number(n) {
    return n.toLocaleString("en-US");
  }

  function day(iso) {
    return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  }

  function version(release) {
    // RedOnion-v4.6.0-20261212-3b3b0414 -> 4.6.0
    var m = /v(\d+\.\d+\.\d+(?:-(?:beta|b|tester)\d+)?)/.exec(release.tag_name);
    return m ? m[1] : release.tag_name;
  }

  function set(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function link(id, href) {
    var el = document.getElementById(id);
    if (el) el.href = href;
  }

  // The full package. A release can also have small updates, for one
  // installed version only (RedOnion-update-<old>-to-<new>.zip): GitHub
  // lists them first, and the button must never give one of them.
  function zipAsset(release) {
    return release.assets.filter(function (a) { return /^RedOnion-v.*\.zip$/.test(a.name); })[0];
  }

  function fill(prefix, release) {
    var zip = zipAsset(release);
    var count = downloads(release); // the full package and the small updates
    if (zip) link(prefix + "-zip", zip.browser_download_url);
    set(prefix + "-meta", "ZIP" + (zip ? " \u00b7 " + (zip.size / 1048576).toFixed(0) + " MB" : "") +
      " \u00b7 " + number(count) + (count === 1 ? " download" : " downloads"));
    set(prefix + "-version", version(release));
    set(prefix + "-date", "Published " + day(release.published_at));
    set(prefix + "-count", number(count) + (count === 1 ? " download" : " downloads"));
    link(prefix + "-link", zip ? zip.browser_download_url : release.html_url);
    link(prefix + "-notes", release.html_url);
  }

  function unavailable(prefix) {
    set(prefix + "-date", "See the GitHub releases page for the current version.");
  }

  // A beta or test build published before the current stable release is
  // older than it: its card says so and its button goes to the stable one.
  function olderThanStable(prefix, release, stable) {
    if (!release || !stable) return;
    if (new Date(release.published_at) >= new Date(stable.published_at)) return;
    var el = document.getElementById(prefix + "-older");
    if (!el) return;
    el.textContent = "Older than the current stable release.";
    el.hidden = false;
    set(prefix + "-link", "Get stable " + version(stable));
    link(prefix + "-link", "#download");
  }

  // Stable: the newest normal release. Beta: the newest pre-release.
  var mainList = releases(MAIN);
  var stableRelease = mainList.then(function (list) {
    return list.filter(function (r) { return !r.prerelease; })[0];
  });

  mainList.then(function (list) {
    var stable = list.filter(function (r) { return !r.prerelease; })[0];
    var beta = list.filter(function (r) { return r.prerelease; })[0];
    if (stable) fill("stable", stable);
    if (beta) fill("beta", beta);
    olderThanStable("beta", beta, stable);
    set("total-main", number(total(list)));
  }).catch(function () {
    unavailable("stable");
    unavailable("beta");
  });

  releases(TESTERS).then(function (list) {
    if (list[0]) fill("testers", list[0]);
    set("total-testers", number(total(list)));
    stableRelease.then(function (stable) { olderThanStable("testers", list[0], stable); }, function () {});
  }).catch(function () { unavailable("testers"); });

  releases(CORES).then(function (list) {
    if (list[0]) {
      set("cores-date", "Published " + day(list[0].published_at));
      link("cores-link", list[0].html_url);
    }
    set("total-cores", number(total(list)));
  }).catch(function () {});

  // Open issues and pull requests: counts from the search API, the five
  // most recent of each listed with their titles (text set, never HTML).
  function openItems(kind, countId, listId) {
    DATA.then(function (d) {
      if (d && d.search && d.search[kind]) return d.search[kind];
      return getJSON("https://api.github.com/search/issues?q=" +
        encodeURIComponent("repo:" + MAIN + " is:open is:" + kind) + "&sort=created&order=desc&per_page=5");
    }).then(function (res) {
        set(countId, number(res.total_count));
        var ul = document.getElementById(listId);
        if (!ul) return;
        if (!res.items.length) {
          var none = document.createElement("li");
          none.className = "none";
          none.textContent = kind === "issue" ? "No open issues right now." : "No open pull requests right now.";
          ul.appendChild(none);
        }
        res.items.forEach(function (item) {
          var li = document.createElement("li");
          var a = document.createElement("a");
          a.href = item.html_url;
          a.textContent = "#" + item.number + " " + item.title;
          li.appendChild(a);
          ul.appendChild(li);
        });
      }).catch(function () {});
  }
  openItems("issue", "open-issues", "issues-list");
  openItems("pr", "open-pulls", "pulls-list");

  fetch(THEMES_INDEX).then(function (r) { return r.json(); }).then(function (index) {
    var n = (index.themes || []).length;
    set("total-themes", n ? number(n) : "Soon");
  }).catch(function () {});

  // Screenshots in a new random order at every visit (Fisher-Yates);
  // without JavaScript they stay in the order of the page.
  var shots = document.querySelector(".shots");
  if (shots) {
    var figs = Array.prototype.slice.call(shots.children);
    for (var i = figs.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = figs[i]; figs[i] = figs[j]; figs[j] = t;
    }
    figs.forEach(function (f) { shots.appendChild(f); });
  }
})();

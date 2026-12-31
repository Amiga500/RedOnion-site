// Search over the whole site: the button beside the light/dark one, or the
// "/" key. The pages themselves are read the first time it opens, so there is
// no list to keep up to date: what a page says can be found. Hidden parts are
// left out. Without JavaScript there is no button.
(function () {
  "use strict";

  var before = document.getElementById("theme-toggle");
  var d = document.createElement("dialog");
  if (!before || !d.showModal || !window.fetch || !window.DOMParser) return;

  // page, group, what to read, where its title is
  var SOURCES = [
    { page: "features.html", group: "Features", items: ".fold .items > li", title: "h3" },
    { page: "index.html", group: "Coming in 4.6.2", items: "#next .card", title: "h3, figcaption b" },
    { page: "compare.html", group: "Compared with Onion", items: "main .how > div, main .upd, main .top5", title: "dt, h2, h3" },
    { page: "faq.html", group: "Questions", items: ".faq h3" },
    { page: "install.html", group: "Installation", items: "main .panel", title: "h2" },
    { page: "features.html", group: "Release highlights", items: "#features .pg li" },
    { page: "index.html", group: "Bug fixes", items: "#fixes .cards li" },
    { page: "gallery.html", group: "Screenshots", items: "#gal figure", title: "figcaption" }
  ];
  var FIRST = 5, KEY = "ro:find";
  var index = null, open = {}, input, list, note;

  // "Wi-Fi", "wifi" and "WiFi" are the same word; so are accented letters
  function plain(s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/[\u2010-\u2015-]/g, "").replace(/[^a-z0-9.+]+/g, " ").trim();
  }
  function text(el) {
    var c = el.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll("svg, .ro, .soon, .new, .updt, a[href*='/commit/']"), function (x) { x.remove(); });
    // a space between blocks: "TabsRecents" is not a word
    Array.prototype.forEach.call(c.querySelectorAll("p, li, span, b, h2, h3, h4, small"), function (x) { x.appendChild(document.createTextNode(" ")); });
    return c.textContent.replace(/\s+/g, " ").trim();
  }
  function read(src, doc) {
    return Array.prototype.map.call(doc.querySelectorAll(src.items), function (el, n) {
      if (el.closest("[hidden]")) return null;
      var t = src.title ? el.querySelector(src.title) : null, title, body, shown;
      if (src.group === "Questions") {
        title = text(el);
        body = el.nextElementSibling ? text(el.nextElementSibling) : "";
      } else {
        title = t ? text(t) : text(el);
        body = t ? text(el) : "";
        if (body.indexOf(title) === 0) body = body.slice(title.length).trim();
        if (el.querySelector("ol")) shown = ""; // a chart: found, but not readable as a line
      }
      if (!title) return null;
      var img = el.querySelector("img"), fold = el.closest(".fold"), v = el.closest(".pg");
      return {
        src: src, n: n, title: title, body: shown === undefined ? body : shown,
        img: img ? img.getAttribute("src") : "",
        hash: fold ? "#" + fold.id : "",
        where: fold ? text(fold.querySelector("h2")) : v ? text(v.querySelector("h4")) : "",
        t: plain(title), b: plain(body)
      };
    }).filter(Boolean);
  }
  function load() {
    if (index) return index;
    var pages = {};
    SOURCES.forEach(function (s) { pages[s.page] = null; });
    index = Promise.all(Object.keys(pages).map(function (p) {
      return fetch(p).then(function (r) {
        if (!r.ok) throw new Error(p + ": " + r.status);
        return r.text();
      }).then(function (h) { pages[p] = new DOMParser().parseFromString(h, "text/html"); });
    })).then(function () {
      return SOURCES.map(function (s) { return read(s, pages[s.page]); });
    });
    index.catch(function () { index = null; }); // no network: again at the next try
    return index;
  }

  // Every word has to be there; the title counts more, the start of a word too
  function score(e, words) {
    var sum = 0;
    for (var i = 0; i < words.length; i++) {
      var w = words[i], t = (" " + e.t).indexOf(" " + w), b = (" " + e.b).indexOf(" " + w);
      if (t === 0) sum += 12;
      else if (t > 0) sum += 9;
      else if (e.t.indexOf(w) >= 0) sum += 5;
      else if (b >= 0) sum += 3;
      else if (w.length > 2 && e.b.indexOf(w) >= 0) sum += 1;
      else return 0;
    }
    return sum;
  }

  function row(e) {
    var a = document.createElement("a"), img, box = document.createElement("span"), b = document.createElement("b"), s;
    a.href = e.src.page + e.hash;
    if (e.img) {
      img = document.createElement("img");
      img.src = e.img; img.alt = ""; img.width = 64; img.height = 48;
      a.appendChild(img);
    }
    b.textContent = e.title;
    box.appendChild(b);
    if (e.body || e.where) {
      s = document.createElement("small");
      s.textContent = e.body ? (e.where ? e.where + ": " : "") + e.body : e.where;
      box.appendChild(s);
    }
    a.appendChild(box);
    a.addEventListener("click", function (ev) {
      if (ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();
      ev.stopPropagation();
      go(e);
    });
    return a;
  }
  function draw() {
    var q = plain(input.value), words = q ? q.split(" ") : [];
    if (!q) { list.textContent = ""; note.textContent = "Features, questions, installation, fixes and screenshots."; return; }
    note.textContent = "Searching...";
    load().then(function (groups) {
      if (plain(input.value) !== q) return; // another letter meanwhile
      list.textContent = "";
      var total = 0;
      groups.map(function (g, i) {
        var hits = g.map(function (e) { return { e: e, s: score(e, words) }; }).filter(function (h) { return h.s; });
        hits.sort(function (x, y) { return y.s - x.s || x.e.n - y.e.n; });
        return { src: SOURCES[i], hits: hits, best: hits.length ? hits[0].s : 0, i: i };
      }).filter(function (g) { return g.hits.length; }).sort(function (x, y) {
        return (y.best >= 9) - (x.best >= 9) || x.i - y.i; // those with the word in a title first
      }).forEach(function (g) {
        total += g.hits.length;
        var h = document.createElement("h3");
        h.textContent = g.src.group + " (" + g.hits.length + ")";
        list.appendChild(h);
        var all = open[g.src.group];
        g.hits.slice(0, all ? undefined : FIRST).forEach(function (x) { list.appendChild(row(x.e)); });
        if (!all && g.hits.length > FIRST) {
          var m = document.createElement("button");
          m.type = "button";
          m.className = "s-more";
          m.textContent = "Show all " + g.hits.length;
          m.addEventListener("click", function () {
            var at = Array.prototype.indexOf.call(stops(), m);
            open[g.src.group] = true;
            draw();
            load().then(function () { if (stops()[at]) stops()[at].focus(); });
          });
          list.appendChild(m);
        }
      });
      note.textContent = !total ? "Nothing found for \"" + input.value.trim() + "\"." : total === 1 ? "1 result" : total + " results";
    }, function () { note.textContent = "The search needs the network. Please try again."; });
  }

  // The chosen result: its page, moved to it and marked for a moment
  function go(e) {
    var here = location.pathname.split("/").pop() || "index.html";
    d.close();
    if (here === e.src.page) {
      if (e.hash && location.hash !== e.hash) {
        history.pushState(null, "", e.hash);
        window.dispatchEvent(new Event("popstate")); // folders.js opens it
      }
      mark(e.src.items, e.n);
      return;
    }
    try { sessionStorage.setItem(KEY, JSON.stringify({ page: e.src.page, items: e.src.items, n: e.n })); } catch (x) {}
    location.href = e.src.page + e.hash;
  }
  function mark(items, n) {
    var el = document.querySelectorAll(items)[n];
    if (!el) return;
    if (el.closest("#gal")) el.hidden = false; // beyond the first pictures
    var box = el.closest("[data-fold]");
    if (box) box.dispatchEvent(new Event("unfold")); // fold.js: beyond the first ones
    var pg = el.closest(".pg");
    if (pg) {
      // a card that turns its pages: this one, and it stays there
      pg.parentNode.dispatchEvent(new Event("mousedown"));
      pg.parentNode.scrollTo({ left: pg.offsetLeft - pg.parentNode.firstElementChild.offsetLeft, behavior: "auto" });
    }
    if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "center", behavior: "auto" });
    el.classList.add("s-found");
    setTimeout(function () { el.classList.remove("s-found"); }, 3000);
  }

  function stops() { return list.querySelectorAll("a, button"); }

  d.className = "search";
  d.setAttribute("aria-label", "Search the site");
  d.innerHTML = '<div class="s-box"><div class="s-top"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L20 20"/></svg>' +
    '<input type="search" placeholder="Search the site" aria-label="Search the site" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">' +
    '<button type="button" class="s-close" aria-label="Close">&times;</button></div>' +
    '<p class="s-note" role="status"></p><div class="s-list"></div></div>';
  document.body.appendChild(d);
  input = d.querySelector("input"); list = d.querySelector(".s-list"); note = d.querySelector(".s-note");

  function show() {
    if (d.open) return;
    d.showModal();
    input.select();
    draw();
    load().catch(function () {});
  }
  var b = document.createElement("button");
  b.type = "button";
  b.className = "theme-toggle search-open";
  b.title = "Search the site (/)";
  b.setAttribute("aria-label", "Search the site");
  b.innerHTML = d.querySelector("svg").outerHTML;
  b.addEventListener("click", show);
  before.parentNode.insertBefore(b, before);

  input.addEventListener("input", function () { open = {}; draw(); });
  d.querySelector(".s-close").addEventListener("click", function () { d.close(); });
  d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
  d.addEventListener("keydown", function (e) {
    var all = stops(), at = Array.prototype.indexOf.call(all, document.activeElement);
    if (e.key === "ArrowDown" && at + 1 < all.length) { e.preventDefault(); all[at + 1].focus(); }
    else if (e.key === "ArrowUp" && at >= 0) { e.preventDefault(); (at ? all[at - 1] : input).focus(); }
    else if (e.key === "Enter" && e.target === input && !e.isComposing && all.length) { e.preventDefault(); all[0].click(); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]") ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    e.preventDefault();
    show();
  });

  // Arrived here from a result on another page
  try {
    var f = JSON.parse(sessionStorage.getItem(KEY));
    sessionStorage.removeItem(KEY);
    if (f && f.page === (location.pathname.split("/").pop() || "index.html")) {
      window.addEventListener("load", function () { setTimeout(function () { mark(f.items, f.n); }, 50); });
    }
  } catch (x) {}
})();

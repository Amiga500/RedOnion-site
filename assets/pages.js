// Features: each card is a row of pages, moved sideways by hand, with the
// dots, or by itself. One card moves every 4 seconds, in turn, so that a page
// stays for 12. Without this script the pages are one long list.
(function () {
  "use strict";
  var root = document.getElementById("features");
  if (!root || !root.querySelectorAll || !window.IntersectionObserver) return;
  var STEP = 4000;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  var cards = [].map.call(root.querySelectorAll(".pages"), function (box) {
    var pages = box.querySelectorAll(".pg"), title = box.parentNode.querySelector("h3").textContent;
    var c = { box: box, n: pages.length, at: 0, mine: false, dots: [] };
    var nav = document.createElement("div");
    nav.className = "dots";
    [].forEach.call(pages, function (pg, i) {
      var d = document.createElement("button");
      d.type = "button";
      d.setAttribute("aria-label", title + ": " + pg.querySelector("h4").textContent.replace(/\s+/g, " ") + ", page " + (i + 1) + " of " + c.n);
      d.addEventListener("click", function () { c.mine = true; go(c, i); });
      nav.appendChild(d);
      c.dots.push(d);
    });
    box.parentNode.appendChild(nav);
    box.classList.add("on");
    box.tabIndex = 0; // moved with the arrows too
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", title);
    // the reader moved this card: it stays where it was left
    ["touchstart", "wheel", "keydown", "mousedown"].forEach(function (e) {
      box.addEventListener(e, function (ev) {
        if (e !== "wheel" || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) c.mine = true;
      }, { passive: true });
    });
    box.addEventListener("scroll", function () {
      mark(c, Math.round(box.scrollLeft / (box.clientWidth || 1)));
    }, { passive: true });
    mark(c, 0);
    return c;
  });
  if (!cards.length) return;

  function mark(c, i) {
    c.at = Math.max(0, Math.min(c.n - 1, i));
    c.dots.forEach(function (d, k) {
      if (k === c.at) d.setAttribute("aria-current", "true");
      else d.removeAttribute("aria-current");
    });
  }
  function go(c, i) {
    c.box.scrollTo({ left: i * c.box.clientWidth, behavior: still.matches ? "auto" : "smooth" });
  }

  // the button that stops all of them
  var stopped = still.matches, seen = false, over = false, turn = 0;
  var b = document.createElement("button");
  b.type = "button";
  b.className = "pages-stop";
  function label() {
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
      (stopped ? 'M8 5v14l11-7z"/></svg>Play' : 'M7 5h4v14H7zM13 5h4v14h-4z"/></svg>Pause');
    b.title = stopped ? "Play: turn the pages automatically" : "Pause: stop turning the pages";
    b.setAttribute("aria-label", b.title);
  }
  b.addEventListener("click", function () {
    stopped = !stopped;
    if (!stopped) cards.forEach(function (c) { c.mine = false; });
    label();
  });
  label();
  root.querySelector(".wrap").insertBefore(b, root.querySelector(".cards"));

  var wrap = root.querySelector(".cards");
  wrap.addEventListener("mouseenter", function () { over = true; });
  wrap.addEventListener("mouseleave", function () { over = false; });
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }, { threshold: 0.2 }).observe(wrap);
  // the width changed: the page stays whole
  window.addEventListener("resize", function () {
    cards.forEach(function (c) { c.box.scrollTo({ left: c.at * c.box.clientWidth, behavior: "auto" }); });
  });
  setInterval(function () {
    if (stopped || !seen || over || document.hidden || wrap.contains(document.activeElement)) return;
    var c = cards[turn++ % cards.length];
    if (!c.mine) go(c, (c.at + 1) % c.n);
  }, STEP);
})();

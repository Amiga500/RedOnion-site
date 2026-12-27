// "If you know Onion": pages turned sideways by hand, with the dots, or by
// themselves every 5 seconds. They wait while the pointer or the keyboard is
// on them and out of sight; the button stops them. Without this script the
// pages are one list in a window that scrolls.
(function () {
  "use strict";
  var box = document.querySelector(".ko-win");
  if (!box || !box.scrollTo || !window.IntersectionObserver) return;
  var STEP = 5000, pages = box.querySelectorAll(".kp"), n = pages.length, at = 0;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  var stopped = still.matches, seen = false, over = false, last = Date.now(), dots = [];
  var nav = document.createElement("div"), b = document.createElement("button");

  function touched() { last = Date.now(); }
  function go(i) { box.scrollTo({ left: i * box.clientWidth, behavior: still.matches ? "auto" : "smooth" }); touched(); }
  function mark(i) {
    at = Math.max(0, Math.min(n - 1, i));
    dots.forEach(function (d, k) {
      if (k === at) d.setAttribute("aria-current", "true");
      else d.removeAttribute("aria-current");
    });
  }
  function label() {
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (stopped ? 'M8 5v14l11-7z' : 'M7 5h4v14H7zM13 5h4v14h-4z') + '"/></svg>';
    b.title = stopped ? "Play: turn the pages automatically" : "Pause: stop turning the pages";
    b.setAttribute("aria-label", b.title);
  }

  nav.className = "ko-dots";
  [].forEach.call(pages, function (p, i) {
    var d = document.createElement("button");
    d.type = "button";
    d.setAttribute("aria-label", (p.querySelector("h3") ? "Only in RedOnion" : "RedOnion beside Onion") + ", page " + (i + 1) + " of " + n);
    d.addEventListener("click", function () { go(i); });
    nav.appendChild(d);
    dots.push(d);
  });
  b.type = "button";
  b.className = "ko-stop";
  b.addEventListener("click", function () { stopped = !stopped; touched(); label(); });
  nav.appendChild(b);
  box.parentNode.insertBefore(nav, box.nextSibling);
  box.classList.add("on");
  label();
  mark(0);

  box.addEventListener("scroll", function () { mark(Math.round(box.scrollLeft / (box.clientWidth || 1))); touched(); }, { passive: true });
  ["touchstart", "keydown"].forEach(function (e) { box.addEventListener(e, touched, { passive: true }); });
  [box, nav].forEach(function (el) {
    el.addEventListener("mouseenter", function () { over = true; });
    el.addEventListener("mouseleave", function () { over = false; touched(); });
  });
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }, { threshold: 0.5 }).observe(box);
  // the width changed: the page stays whole
  window.addEventListener("resize", function () { box.scrollTo({ left: at * box.clientWidth, behavior: "auto" }); });
  setInterval(function () {
    if (stopped || !seen || over || document.hidden) touched();
    else if (document.activeElement === box) touched();
    else if (Date.now() - last >= STEP) go((at + 1) % n);
  }, 250);
})();

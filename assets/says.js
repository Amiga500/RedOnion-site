// What people say: a wall of columns that move slowly, one up and one down,
// in another order at every visit. The pointer on it and Pause stop it, Show
// all lists the comments. Without JavaScript all of them are in the page.
(function () {
  "use strict";

  var SPEED = 24; // pixels a second
  var box = document.getElementById("says");
  if (!box) return;
  var cards = Array.prototype.slice.call(box.querySelectorAll("blockquote"));
  var bar = document.querySelector(".says-bar");
  var phone = window.matchMedia("(max-width: 600px)");
  var tablet = window.matchMedia("(max-width: 900px)");
  var stopped = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var all = false, seen = true;

  for (var i = cards.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)), t = cards[i];
    cards[i] = cards[j]; cards[j] = t;
  }

  function clear() { while (box.firstChild) box.removeChild(box.firstChild); }

  function build() {
    clear();
    box.classList.toggle("wall", !all);
    if (all) {
      cards.forEach(function (c) { box.appendChild(c); });
      return;
    }
    var n = phone.matches ? 1 : tablet.matches ? 2 : 3, cols = [];
    box.style.setProperty("--cols", n);
    for (var k = 0; k < n; k++) {
      var d = document.createElement("div");
      d.className = "says-col" + (k % 2 ? " down" : "");
      box.appendChild(d);
      cols.push(d);
    }
    // each one goes to the shortest column
    cards.forEach(function (c) {
      cols.reduce(function (a, b) { return b.offsetHeight < a.offsetHeight ? b : a; }).appendChild(c);
    });
    // a copy below, so that the movement has no end; not read twice aloud
    cols.forEach(function (d) {
      Array.prototype.slice.call(d.children).forEach(function (c) {
        var copy = c.cloneNode(true);
        copy.setAttribute("aria-hidden", "true");
        d.appendChild(copy);
      });
    });
    time();
  }
  function time() {
    Array.prototype.forEach.call(box.querySelectorAll(".says-col"), function (d) {
      d.style.setProperty("--time", Math.round(d.offsetHeight / 2 / SPEED) + "s");
    });
  }
  function still() { box.classList.toggle("still", stopped || !seen); }

  function button() {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pages-stop";
    bar.appendChild(b);
    return b;
  }
  var stop = button(), list = button();
  function label() {
    stop.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
      (stopped ? 'M8 5v14l11-7z"/></svg>Play' : 'M7 5h4v14H7zM13 5h4v14h-4z"/></svg>Pause');
    stop.setAttribute("aria-label", stopped ? "Play: move the comments automatically" : "Pause: stop moving the comments");
    stop.hidden = all;
    list.textContent = all ? "Show fewer" : "Show all " + cards.length;
    list.setAttribute("aria-expanded", String(all));
    still();
  }
  stop.addEventListener("click", function () { stopped = !stopped; label(); });
  list.addEventListener("click", function () {
    all = !all;
    build();
    label();
    if (!all) document.getElementById("comments").scrollIntoView();
  });
  build();
  label();
  [phone, tablet].forEach(function (m) { if (m.addEventListener) m.addEventListener("change", build); });
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; still(); }).observe(box);
  }
})();

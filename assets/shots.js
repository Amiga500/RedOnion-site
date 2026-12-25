// The screenshots of the home page: other ones at every visit, taken from the
// Gallery's (shots.json), and one of them changes every few seconds, fading
// into the next. They wait while the pointer or the keyboard is on them, while
// one is open large and out of sight; the button stops them. No movement when
// the system asks for less of it. Without JavaScript those of the page stay.
(function () {
  "use strict";

  var STEP = 2200;
  var box = document.querySelector(".shots");
  if (!box || !window.fetch) return;
  var figs = Array.prototype.slice.call(box.querySelectorAll("figure"));
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  var stopped = still.matches, seen = false, over = false, busy = false, turn = [], ALL, shown, SOON = "";

  function url(p) { return "assets/shots/" + p[0] + ".webp"; }
  function mixed(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function put(f, p) {
    var img = f.querySelector("img"), c = f.querySelector("figcaption");
    img.src = url(p);
    img.alt = p[1];
    if (img.hasAttribute("aria-label")) img.setAttribute("aria-label", "Enlarge: " + p[1]);
    c.textContent = p[1];
    if (p[2] && SOON) {
      var s = document.createElement("span");
      s.className = "soon";
      s.textContent = SOON;
      c.appendChild(document.createTextNode(" "));
      c.appendChild(s);
    }
  }

  // Never two of the same page of a program together, at most three of the main
  // menu, the consoles or the apps, never the same background or the same colour
  // twice, and always at least NEWEST of the latest version and at most GREY
  // mostly grey ones: the first in the queue that fits,
  // or null.
  var NEWEST = 4, GREY = 2;
  function kind(p) { return /^(Main menu|Console|Apps)/.test(p[1]) ? p[1].split(" ")[0] : p[1].split(",")[0]; }
  function fits(p, others) {
    if (p[5] && others.filter(function (o) { return o[5]; }).length >= GREY) return false;
    if (others.some(function (o) { return (p[3] && o[3] === p[3]) || (p[4] >= 0 && o[4] === p[4]); })) return false;
    var k = kind(p), n = others.filter(function (o) { return kind(o) === k; }).length;
    return n < (/^(Main|Console|Apps)$/.test(k) ? 3 : 1);
  }
  function pick(k) {
    var others = shown.filter(function (_, i) { return i !== k; }), i;
    var need = others.filter(function (o) { return o[2]; }).length < NEWEST;
    for (i = 0; i < ALL.length; i++) if ((!need || ALL[i][2]) && fits(ALL[i], others)) return ALL.splice(i, 1)[0];
    return null;
  }
  // The first nine: mixed again until all of them fit
  function deal(list, n) {
    for (var t = 0; t < 200; t++) {
      ALL = mixed(list.slice());
      shown = [];
      while (shown.length < n) {
        var p = pick(-1);
        if (!p) break;
        shown.push(p);
      }
      if (shown.length === n) return mixed(shown);
    }
    return shown = shown.concat(ALL.splice(0, n - shown.length));
  }

  // On tablets and phones the ninth is not shown (alt.css)
  function visible() { return figs.filter(function (f) { return f.offsetWidth; }); }

  // The next picture is put behind, the one in front fades away, then takes
  // the next one's place.
  function change(k, next) {
    var f = figs[k], img = f.querySelector("img"), pre = new Image();
    busy = true;
    pre.onerror = function () { ALL.push(next); busy = false; };
    pre.onload = function () {
      img.parentNode.style.backgroundImage = 'url("' + url(next) + '")';
      img.classList.add("away");
      setTimeout(function () {
        ALL.push(shown[k]);
        shown[k] = next;
        var done = false;
        function back() {
          if (done) return;
          done = true;
          img.classList.remove("away");
          busy = false;
        }
        setTimeout(back, 1500);
        put(f, next);
        // decoded, not only loaded: the picture before showed again for a
        // moment, over the new caption
        if (img.decode) img.decode().then(back, back);
        else img.addEventListener("load", back, { once: true });
      }, 700);
    };
    pre.src = url(next);
  }

  fetch("assets/shots.json").then(function (r) { return r.json(); }).then(function (data) {
    // {soon: the label of the latest version while it is not out, shots: [[file, caption, 1 when of the latest version,
    // number of the background or 0, colour or -1, 1 when mostly grey]]}
    var list = data.shots;
    SOON = data.soon;
    if (list.length <= figs.length) return;
    deal(list, figs.length);
    figs.forEach(function (f, k) { put(f, shown[k]); });
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pages-stop";
    function label() {
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
        (stopped ? 'M8 5v14l11-7z"/></svg>Play' : 'M7 5h4v14H7zM13 5h4v14h-4z"/></svg>Pause');
      b.title = stopped ? "Play: change the screenshots automatically" : "Pause: stop changing the screenshots";
      b.setAttribute("aria-label", b.title);
    }
    b.addEventListener("click", function () { stopped = !stopped; label(); });
    label();
    document.querySelector(".shots-bar").appendChild(b);

    box.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") over = true; });
    box.addEventListener("pointerleave", function () { over = false; });
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }, { threshold: 0.2 }).observe(box);
    }
    else seen = true;
    setInterval(function () {
      if (stopped || !seen || over || busy || document.hidden || box.contains(document.activeElement) ||
          document.querySelector("dialog[open]")) return;
      // on a phone they scroll sideways: the one in front changes
      if (box.scrollWidth > box.clientWidth + 4) {
        var front = Math.min(visible().length - 1, Math.round(box.scrollLeft / (figs[0].offsetWidth + 12)));
        change(front, pick(front) || ALL.shift());
        return;
      }
      // when nothing in the queue fits a place, another one changes
      for (var tries = 0; tries < figs.length; tries++) {
        if (!turn.length) turn = mixed(visible().map(function (f) { return figs.indexOf(f); }));
        var k = turn.pop(), next = figs[k].offsetWidth ? pick(k) : null;
        if (next) { change(k, next); return; }
      }
    }, STEP);
  }).catch(function () {});
})();

// Light / dark switch. The choice is kept in localStorage; the page starts
// dark unless the visitor chose light (the <head> script applies it early).
(function () {
  "use strict";
  var b = document.getElementById("theme-toggle");
  if (!b) return;
  function label() {
    var light = document.documentElement.getAttribute("data-theme") === "light";
    b.setAttribute("aria-label", light ? "Switch to the dark version" : "Switch to the light version");
    b.title = b.getAttribute("aria-label");
  }
  b.addEventListener("click", function () {
    var light = document.documentElement.getAttribute("data-theme") !== "light";
    if (light) document.documentElement.setAttribute("data-theme", "light");
    else document.documentElement.removeAttribute("data-theme");
    try { localStorage.setItem("theme", light ? "light" : "dark"); } catch (e) {}
    label();
  });
  label();
})();

// Accent colour of the day: the name in the notes, and a click on the palette
// button shows the next one (kept for this visit only). The <head> script sets it before drawing.
(function () {
  "use strict";
  var A = ["red", "blue", "purple", "teal", "pink", "orange", "green", "gold", "graphite", "coral", "brown", "olive", "cyan", "navy", "fuchsia"];
  function cur() { return document.documentElement.getAttribute("data-accent") || "red"; }
  function cap(n) { return n.charAt(0).toUpperCase() + n.slice(1); }
  function show() {
    var b = document.querySelectorAll(".accent-name");
    for (var i = 0; i < b.length; i++) b[i].textContent = cap(cur());
    var t = document.getElementById("accent-toggle");
    if (t) t.title = "Accent colour: " + cap(cur()) + ". Click for the next one.";
  }
  document.addEventListener("click", function (e) {
    var t = e.target;
    // the palette button in the header
    if (!t || !t.closest || !t.closest("#accent-toggle")) return;
    var n = A[(A.indexOf(cur()) + 1) % A.length];
    if (n === "red") document.documentElement.removeAttribute("data-accent");
    else document.documentElement.setAttribute("data-accent", n);
    try { sessionStorage.setItem("accent", n); } catch (x) {}
    show();
  });
  show();
})();

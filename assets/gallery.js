// The Gallery: filters by kind and by accent colour, a part of the pictures
// at a time. Without JavaScript all of them are in the page, loaded as the
// reader reaches them.
(function () {
  "use strict";

  var STEP = 24;
  var bar = document.getElementById("gal-bar"), more = document.getElementById("gal-more");
  if (!bar) return;
  var figs = Array.prototype.slice.call(document.querySelectorAll("#gal figure"));
  var kind = "", accent = "", limit = STEP;

  function show() {
    var n = 0;
    figs.forEach(function (f) {
      var ok = (!kind || f.dataset.g === kind) && (!accent || f.dataset.a === accent);
      if (ok) n++;
      f.hidden = !ok || n > limit;
    });
    more.parentNode.hidden = n <= limit;
    document.getElementById("gal-n").textContent = n === 1 ? "1 picture" : n + " pictures";
    Array.prototype.forEach.call(bar.querySelectorAll("button"), function (b) {
      // All: no kind and no colour chosen
      var on = b.dataset.g === "" ? !kind && !accent : b.dataset.g !== undefined ? b.dataset.g === kind : b.dataset.a === accent;
      b.setAttribute("aria-pressed", String(on));
      // a colour without pictures of this kind can't be chosen
      if (b.dataset.a) {
        b.disabled = b.dataset.a !== accent && !figs.some(function (f) {
          return (!kind || f.dataset.g === kind) && f.dataset.a === b.dataset.a;
        });
      }
    });
  }
  bar.addEventListener("click", function (e) {
    var b = e.target;
    if (b.tagName !== "BUTTON") return;
    if (b.dataset.g === "") kind = accent = "";
    else if (b.dataset.g !== undefined) {
      kind = b.dataset.g;
      if (accent && !figs.some(function (f) { return f.dataset.g === kind && f.dataset.a === accent; })) accent = "";
    }
    else accent = accent === b.dataset.a ? "" : b.dataset.a; // again: every colour
    limit = STEP;
    show();
  });
  more.addEventListener("click", function () { 
    var from = limit;
    limit += STEP * 2;
    show();
    // the keyboard goes on from the first new picture, also when the button goes
    var next = figs.filter(function (f) { return !f.hidden; })[from];
    var img = next && next.querySelector("img");
    if (img) { if (!img.hasAttribute("tabindex")) img.tabIndex = 0; img.focus({ preventScroll: true }); }
  });
  bar.hidden = false;
  show();
})();

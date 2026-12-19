// Total visits to the website, from GoatCounter's public counter (no
// cookies, no personal data). The line stays hidden until the number
// arrives, so nothing is shown if the counter cannot be read.
(function () {
  "use strict";
  var el = document.getElementById("site-visits");
  if (!el) return;
  fetch("https://redonion.goatcounter.com/counter/TOTAL.json").then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (d) {
    if (!d || !d.count) return;
    el.textContent = d.count + (d.count === "1" ? " visit" : " visits") + " to this website since December 2026.";
    el.hidden = false;
  }).catch(function () {});
})();

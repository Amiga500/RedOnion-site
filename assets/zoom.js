// Screenshots opened large with a click: arrows, swipe, Escape. The large
// view is a <dialog>, so the keyboard stays in it and goes back to the
// picture when it closes. Without JavaScript the pictures stay as they are.
(function () {
  "use strict";

  var d = document.createElement("dialog");
  if (!d.showModal) return;
  var IMAGES = ".nextrel img, .shots img, .items img, .gal img";
  var DEVICES = ".devices-list .dev-img"; // the consoles: among themselves, with a larger file
  var at = 0, x0 = null, devices = false;
  function pictures() {
    var had = {};
    if (devices) return Array.prototype.slice.call(document.querySelectorAll(DEVICES));
    // each picture once, and in Features those of the open folder, in the Gallery those shown
    return Array.prototype.slice.call(document.querySelectorAll(IMAGES)).filter(function (img) {
      return had[img.src] || img.closest("[hidden]") || !img.getClientRects().length ? false : (had[img.src] = true);
    });
  }

  d.className = "zoom";
  d.setAttribute("aria-label", "Screenshot");
  d.innerHTML = '<button type="button" class="z-close" aria-label="Close">&times;</button>' +
    '<button type="button" class="z-prev" aria-label="Previous">&#8249;</button>' +
    '<figure><img alt=""><figcaption></figcaption></figure>' +
    '<button type="button" class="z-next" aria-label="Next">&#8250;</button>';
  document.body.appendChild(d);
  var big = d.querySelector("img"), text = d.querySelector("figcaption");

  function show(i) {
    var all = pictures();
    if (!all.length) return;
    at = (i + all.length) % all.length;
    // a new <img> each time: the old one goes on showing the picture before
    // until the new one is loaded and decoded
    var fresh = document.createElement("img");
    fresh.decoding = "sync";
    fresh.alt = all[at].alt;
    fresh.src = all[at].getAttribute("data-big") || all[at].src;
    big.replaceWith(fresh);
    big = fresh;
    text.textContent = devices ? all[at].alt + ". " + all[at].parentNode.querySelector("span").textContent
      : all[at].alt + " (" + (at + 1) + " of " + all.length + ")";
  }
  Array.prototype.forEach.call(document.querySelectorAll(IMAGES + ", " + DEVICES), function (img) {
    var device = img.matches(DEVICES);
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", "Enlarge: " + img.alt);
    img.classList.add("zoomable");
    function open() {
      devices = device;
      d.classList.toggle("dev", device);
      d.setAttribute("aria-label", device ? "Console" : "Screenshot");
      show(pictures().map(function (p) { return p.src; }).indexOf(img.src));
      d.showModal();
    }
    (device ? img.closest("li") : img).addEventListener("click", open);
    img.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    });
  });
  d.querySelector(".z-prev").addEventListener("click", function () { show(at - 1); });
  d.querySelector(".z-next").addEventListener("click", function () { show(at + 1); });
  d.addEventListener("click", function (e) {
    if (e.target === d || e.target.tagName === "FIGURE" || e.target.className === "z-close") d.close();
  });
  d.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });
  d.addEventListener("touchstart", function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  d.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
  });
})();

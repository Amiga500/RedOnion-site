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

// The Features page as folders: only the grid of folders shows, and the one
// opened takes its place. The address carries it (#apps), so links and the
// browser's Back work; #all shows everything. Without JavaScript the page has
// the grid and every folder below it.
(function () {
  "use strict";

  var grid = document.getElementById("folders");
  if (!grid) return;
  var folds = Array.prototype.slice.call(document.querySelectorAll(".fold"));
  var main = grid.parentNode, first = true, last = null;

  function show() {
    var id = location.hash.slice(1), open = null;
    folds.forEach(function (f) { if (f.id === id) open = f; });
    var all = id === "all";
    grid.hidden = !!open;
    main.classList.toggle("one", !!open);
    folds.forEach(function (f) { f.hidden = !all && f !== open; });
    main.querySelector(".all-link").textContent = all ? "Show the folders" : "Show everything on one page";
    main.querySelector(".all-link").href = all ? "#folders" : "#all";
    if (!first || open) window.scrollTo(0, 0);
    if (!first && open) open.querySelector("h2").focus({ preventScroll: true });
    // back to the folders: the keyboard goes to the one just closed
    var back = !first && !open && !all && last && grid.querySelector('a[href="#' + last.id + '"]');
    if (back) back.focus({ preventScroll: true });
    if (open) last = open;
    first = false;
  }
  window.addEventListener("hashchange", show);
  window.addEventListener("popstate", show);
  // Taken before theme.js, which scrolls to the target of a link in the page
  // and drops the #name from the address: here the name opens the folder.
  main.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    e.stopPropagation();
    history.pushState(null, "", a.getAttribute("href"));
    show();
  });
  show();
  // a link to a folder: the browser scrolls to it after this, under the header
  if (folds.some(function (f) { return !f.hidden; })) {
    window.addEventListener("load", function () { setTimeout(function () { window.scrollTo(0, 0); }, 0); });
  }
})();

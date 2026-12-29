// Phones: the long lists show their first items and a button for the others
// (data-fold: how many stay). On larger screens, and without this script,
// everything is there.
(function () {
  "use strict";
  [].forEach.call(document.querySelectorAll("[data-fold]"), function (box, n) {
    var items = [].slice.call(box.children), keep = +box.getAttribute("data-fold");
    if (items.length <= keep) return;
    items.forEach(function (e, i) { if (i >= keep) e.classList.add("fold-off"); });
    if (!box.id) box.id = "fold-" + n;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn fold-btn";
    b.setAttribute("aria-controls", box.id);
    function set(open) {
      box.classList.toggle("unfolded", open);
      b.setAttribute("aria-expanded", open);
      b.textContent = open ? "Show less" : "Show all " + items.length;
    }
    b.addEventListener("click", function () {
      var open = !box.classList.contains("unfolded");
      set(open);
      if (!open) b.scrollIntoView({ block: "center" }); // not lost far below
    });
    box.addEventListener("unfold", function () { set(true); }); // search.js: a result inside
    set(false);
    box.parentNode.insertBefore(b, box.nextSibling);
  });
})();

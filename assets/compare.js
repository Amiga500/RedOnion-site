// RedOnion and Onion side by side. Figures from docs/TECHNICAL.md
// ("At a glance"): measured on a Miyoo Mini+ or a PC, or counted in the
// code of both projects; the boot and game cache rows are robcodedev's figures
// (boot: Onion 4.4.0 beta against RedOnion 4.6.1 tester 7 on the same
// device; game cache and idle CPU: Open MainUI against the stock MainUI).
// Automated tests: 4.6.1 Tester 7, 2,625 C unit tests and 509 shell
// script tests, all passing. Each row has its own scale.
(function () {
  "use strict";

  var ROWS = [
    { label: "Boot to the main menu, from the green LED", onion: 17, red: 10, show: ["~17 s", "~10 s"], better: "lower" },
    { label: "From the boot logo to the main menu", onion: 10, red: 3, show: ["~10 s", "~3 s"], better: "lower" },
    { label: "CPU use while idle in the menus (Open MainUI)", onion: 10, red: 1, show: ["~10%", "~1%"], better: "lower" },
    { label: "Rebuilding a large game cache (Open MainUI)", onion: 300, red: 1, show: ["~300 s", "~1 s"], better: "lower" },
    { label: "Processes started to launch a game", onion: 25, red: 2, show: ["~25", "~2"], better: "lower" },
    { label: "SD card writes per volume step", onion: 14, red: 1, show: ["~14", "1"], better: "lower" },
    { label: "Processes for the blue-light check, every 15 s", onion: 20, red: 0, show: ["~20", "0"], better: "lower" },
    { label: "Memory leaked per MainUI cache lookup", onion: 570, red: 0, show: ["~570 KB", "0"], better: "lower" },
    { label: "Opening Play Activity with 60,000 sessions (PC)", onion: 66, red: 34, show: ["66 ms", "34 ms"], better: "lower" },
    { label: "Automated tests (C code and shell scripts)", onion: 1, red: 3134, show: ["1", "3,134"], better: "higher" }
  ];

  var rows = document.getElementById("cmp-rows");
  var tbody = document.querySelector("#cmp-table tbody");
  var tip = document.getElementById("cmp-tip");
  if (!rows) return;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function bar(kind, value, max, shown, row) {
    var line = el("div", "cmp-line");
    var track = el("div", "cmp-track");
    var b = el("div", "cmp-bar " + kind);
    // A zero still shows a short bar, so the row does not look empty (Rob)
    b.style.width = value > 0 ? Math.max(1.5, value / max * 100) + "%" : "5px";
    track.appendChild(b);
    line.appendChild(track);
    line.appendChild(el("span", "cmp-val", shown));
    var name = kind === "red" ? "RedOnion" : "Onion";
    line.tabIndex = 0;
    line.setAttribute("aria-label", row.label + ", " + name + ": " + shown);
    function show(ev) {
      tip.textContent = name + ": " + shown + " (" + row.better + " is better)";
      tip.hidden = false;
      var r = line.getBoundingClientRect();
      tip.style.left = (r.left + window.scrollX + 8) + "px";
      tip.style.top = (r.top + window.scrollY - 34) + "px";
    }
    line.addEventListener("mouseenter", show);
    line.addEventListener("focus", show);
    line.addEventListener("mouseleave", function () { tip.hidden = true; });
    line.addEventListener("blur", function () { tip.hidden = true; });
    return line;
  }

  ROWS.forEach(function (r) {
    var max = Math.max(r.onion, r.red);
    var item = el("div", "cmp-row");
    var head = el("div", "cmp-head");
    head.appendChild(el("span", "cmp-label", r.label));
    head.appendChild(el("span", "cmp-better", r.better + " is better"));
    item.appendChild(head);
    item.appendChild(bar("onion", r.onion, max, r.show[0], r));
    item.appendChild(bar("red", r.red, max, r.show[1], r));
    rows.appendChild(item);

    if (tbody) {
      var tr = el("tr");
      tr.appendChild(el("td", "", r.label + " (" + r.better + " is better)"));
      tr.appendChild(el("td", "", r.show[0]));
      tr.appendChild(el("td", "", r.show[1]));
      tbody.appendChild(tr);
    }
  });
})();

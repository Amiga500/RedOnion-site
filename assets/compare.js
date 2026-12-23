// RedOnion and Onion side by side. Checked again 18/12/2026: blue-light
// check (upstream blue_light.sh through system(): 49 PIDs) and launch
// parsing (upstream launch_game up to the services kill: 35 PIDs; RedOnion
// tester 7: 11) counted on a Mini+ and on a PC with busybox, same results;
// volume step: upstream settings_save() fsyncs 14 files; cache lookup leak:
// upstream cacheDB.h, 5,000-row cache with real row sizes: 0.15 to 1.3 MB
// and 1 fd per lookup depending on the game's position, ~0.7 MB average (PC);
// Play Activity: 67.7 vs 33.4 ms (PC); NEON: 7 asm + 2 intrinsics, none
// upstream; 7 asm kernels 1.4-2.9x plain C on a Mini+. Otherwise counted in the code of both projects; the boot and game cache rows are robcodedev's figures
// (boot: Onion 4.4.0 beta against RedOnion 4.6.1 tester 7 on the same
// device; game cache and idle CPU: Open MainUI against the stock MainUI;
// game cache on the same set, 5,000 arcade games and 15,000 images, 19/12;
// global search on all consoles, stock MainUI against Open MainUI, about
// 4,000 results, 58 s against 2 s, robcodedev 19/12: "an extreme search").
// The dev bar: 4.6.2-dev8 with Open MainUI 1.2.2 rc2, phone video of 4 cold
// boots on a Mini+ (23/12/2026), from the first frame without the Miyoo logo to
// the first with the whole menu: 2.03 s in each, one frame is 0.03 s. From
// the first frame with the green LED on: 9.25 s in three, 8.69 s in one.
// Automated tests: 4.6.1 Tester 7, 2,625 in total (2,118 C unit tests and
// 507 shell script tests), all passing. Each row has its own scale.
(function () {
  "use strict";

  var ROWS = [
    { label: "Boot to the main menu, from the green LED", onion: 17, red: 10, show: ["~17 s", "~10 s"], better: "lower",
      dev: { value: 9.25, show: "~9.3 s", name: "4.6.2 test build" } },
    { label: "From the end of the boot logo to the main menu", onion: 10, red: 3, show: ["~10 s", "~3 s"], better: "lower",
      dev: { value: 2.03, show: "~2.0 s", name: "4.6.2 test build" } },
    { label: "CPU while idle in the menus", onion: 10, red: 1, show: ["~10%", "~1%"], better: "lower" },
    { label: "Rebuilding the game cache, 5,000 arcade games", onion: 330, red: 1, show: ["330 s", "~1 s"], better: "lower" },
    { label: "Global search on all consoles, ~4,000 results", onion: 58, red: 2, show: ["58 s", "2 s"], better: "lower" },
    { label: "Processes to read the game launch command", onion: 35, red: 11, show: ["35", "11"], better: "lower" },
    { label: "Files written to the SD card per volume step", onion: 14, red: 1, show: ["14", "1"], better: "lower" },
    { label: "Blue-light schedule on: processes every 15 s", onion: 50, red: 0, show: ["~50", "0"], better: "lower" },
    { label: "Memory leaked per cache lookup, 5,000 games (PC)", onion: 700, red: 0, show: ["~0.7 MB", "0"], better: "lower" },
    { label: "Opening Play Activity with 60,000 sessions (PC)", onion: 66, red: 34, show: ["66 ms", "34 ms"], better: "lower" },
    { label: "Automated tests (C code and shell scripts)", onion: 1, red: 2625, show: ["1", "2,625"], better: "higher" },
    { label: "Pixel routines in hand-written NEON assembly", onion: 0, red: 7, show: ["0", "7"], better: "higher" }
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
    var name = kind === "onion" ? "Onion" : "RedOnion";
    if (kind === "red dev") {
      name += " " + row.dev.name;
      track.appendChild(el("span", "cmp-dev", row.dev.name));
    }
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
    if (r.dev) item.appendChild(bar("red dev", r.dev.value, max, r.dev.show, r));
    rows.appendChild(item);

    if (tbody) {
      var tr = el("tr");
      tr.appendChild(el("td", "", r.label + " (" + r.better + " is better)"));
      tr.appendChild(el("td", "", r.show[0]));
      tr.appendChild(el("td", "", r.show[1] + (r.dev ? " (" + r.dev.name + ": " + r.dev.show + ")" : "")));
      tbody.appendChild(tr);
    }
  });
})();

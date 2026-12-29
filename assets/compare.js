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
// Fast boot, an option, off by default (1200 MHz, no overclock, no RedOnion
// logo): 4.6.2-dev11, same method and console, 4 cold boots: 1.10, 0.93, 0.90
// and 0.90 s from the Miyoo logo, 8.36 s from the LED in the two where it is
// seen coming on.
// The LED row since 27/12/2026: 4.6.2-tester5p1, one cold boot each on the same
// Mini+, from the first frame with the LED to the first with the menu: 8.72 s,
// fast boot 7.82 s. The Miyoo logo ended 6.72 s after the LED, against 7.2 s in
// most of the boots of 23/12: the difference is the firmware's, RedOnion's part
// is the same (2.03 s, fast boot 1.10 s).
// MENU, save and close: the RetroArch of Onion 4.4.0 beta, RedOnion 4.6.1 and
// 4.6.2 tester 2 on one Mini+ (26/12/2026), same Neo Geo game (28 MB) and same
// save state, 3 runs each in turn; sum of the first GET_STATUS, the save of the
// automatic state and the close: 3.28, 3.38, 3.32 s; 3.34, 3.34, 3.35 s; 0.47,
// 0.53, 0.46 s. Update download: size of the published zips in MiB (Onion
// 4.4.0 beta, RedOnion 4.6.1) and of the small update used in the trials.
// Big Neo Geo games: four encrypted games of 64 MB of graphics on one Mini+
// (26/12/2026), from the start of RetroArch to the game: 46.6 (two runs), 52.3,
// 45.2 and 51.7 s, against 10.4, 14.5, 13.4 and 11.5 s. The first core is the
// file that both Onion and RedOnion 4.6.1 ship, run in RedOnion.
// Automated tests: 4.6.1, 2,638 in total (2,128 C unit tests and
// 510 shell script tests); 4.6.2 tester 6, 3,077 (2,422 and 655), all passing.
// Each row has its own scale.
(function () {
  "use strict";

  var ROWS = [
    { label: "Update download", onion: 412, show: ["412 MB"], better: "lower",
      dev: [{ value: 17, show: "17 MB", name: "4.6.2, small update" }] },
    { label: "Mini+: boot to the main menu, from the green LED", onion: 17, show: ["~17 s"], better: "lower",
      dev: [{ value: 8.72, show: "~8.7 s", name: "4.6.2 test build" }, { value: 7.82, show: "~7.8 s", name: "4.6.2, fast boot on" }] },
    { label: "Mini+: end of the Miyoo logo to the main menu", onion: 10, show: ["~10 s"], better: "lower",
      dev: [{ value: 2.03, show: "~2.0 s", name: "4.6.2 test build" }, { value: 0.96, show: "~1.0 s", name: "4.6.2, fast boot on" }] },
    { label: "Mini+: loading a big Neo Geo game", onion: 49, show: ["~49 s"], better: "lower",
      dev: [{ value: 12.4, show: "~12 s", name: "4.6.2 test build" }] },
    { label: "Mini+: MENU, save and close in a Neo Geo game", onion: 3.33, show: ["~3.3 s"], better: "lower",
      dev: [{ value: 0.49, show: "~0.5 s", name: "4.6.2 test build" }] },
    { label: "Game cache: 5,000 arcade games, 15,000 pictures", onion: 330, red: 1, show: ["330 s", "~1 s"], better: "lower" },
    { label: "Global search on all consoles, ~4,000 results", onion: 58, red: 2, show: ["58 s", "2 s"], better: "lower" },
    { label: "CPU while idle in the menus", onion: 10, red: 1, show: ["~10%", "~1%"], better: "lower" },
    { label: "Files written to the SD card per volume step", onion: 14, red: 1, show: ["14", "1"], better: "lower" }
  ];

  // Counted in the code or measured on a PC: not seen in use, so in their own fold
  var TECH = [
    { label: "Memory leaked per cache lookup, 5,000 games (PC)", onion: 700, red: 0, show: ["~0.7 MB", "0"], better: "lower" },
    { label: "Blue-light schedule on: processes every 15 s", onion: 50, red: 0, show: ["~50", "0"], better: "lower" },
    { label: "Processes to read the game launch command", onion: 35, red: 11, show: ["35", "11"], better: "lower" },
    { label: "Opening Play Activity with 60,000 sessions (PC)", onion: 66, red: 34, show: ["66 ms", "34 ms"], better: "lower" },
    { label: "Automated tests (C code and shell scripts)", onion: 1, show: ["1"], better: "higher", max: 5400,
      dev: [{ value: 3077, show: "3,077", name: "4.6.2 test build" }] },
    { label: "Pixel routines in hand-written NEON assembly", onion: 0, red: 7, show: ["0", "7"], better: "higher" }
  ];

  var rows = document.getElementById("cmp-rows");
  var tech = document.getElementById("cmp-tech");
  var tbody = document.querySelector("#cmp-table tbody");
  var tip = document.getElementById("cmp-tip");
  if (!rows) return;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function bar(kind, value, max, shown, row, dev) {
    var line = el("div", "cmp-line");
    var track = el("div", "cmp-track");
    var b = el("div", "cmp-bar " + kind);
    // A zero still shows a short bar, so the row does not look empty (Rob)
    b.style.width = value > 0 ? Math.max(1.5, value / max * 100) + "%" : "5px";
    track.appendChild(b);
    line.appendChild(track);
    line.appendChild(el("span", "cmp-val", shown));
    var name = kind === "onion" ? "Onion" : "RedOnion";
    if (dev) {
      name += " " + dev;
      track.appendChild(el("span", "cmp-dev", dev));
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

  function add(into, r) {
    // max: a scale of its own, when the version in development is the longest
    // bar, to leave room for its name
    // red left out: only the version in development is shown next to Onion (update, boot, Neo Geo, tests)
    var max = r.max || Math.max(r.onion, r.red || 0);
    var item = el("div", "cmp-row");
    var head = el("div", "cmp-head");
    head.appendChild(el("span", "cmp-label", r.label));
    head.appendChild(el("span", "cmp-better", r.better + " is better"));
    item.appendChild(head);
    item.appendChild(bar("onion", r.onion, max, r.show[0], r));
    if (r.red !== undefined) item.appendChild(bar("red", r.red, max, r.show[1], r));
    (r.dev || []).forEach(function (d) { item.appendChild(bar("red dev", d.value, max, d.show, r, d.name)); });
    into.appendChild(item);

    if (tbody) {
      var tr = el("tr");
      tr.appendChild(el("td", "", r.label + " (" + r.better + " is better)"));
      tr.appendChild(el("td", "", r.show[0]));
      tr.appendChild(el("td", "", r.red === undefined ? r.dev.map(function (d) { return d.show + " (" + d.name + ")"; }).join(", ") : r.show[1] + (r.dev || []).map(function (d) { return " (" + d.name + ": " + d.show + ")"; }).join("")));
      tbody.appendChild(tr);
    }
  }
  ROWS.forEach(function (r) { add(rows, r); });
  if (tech) TECH.forEach(function (r) { add(tech, r); });
})();

(function () {
  "use strict";
  if (location.hash) document.documentElement.classList.add("still");
  var SESSION = [["Turn the console on", 16.97, 8.56], ["Search for a game by a word", 3.35, 0.42], ["Start the game", 1.76, 0.44], ["Open the GameSwitcher", 1.72, 0.46], ["Back into the game", 1.20, 0.12], ["Open the GameSwitcher again", 1.72, 0.46], ["Change to another game", 1.20, 0.68], ["Leave to the list", 1.71, 0.39], ["Open Tweaks", 1.58, 0.34], ["Open Themes", 6.20, 0.38]];
  var $ = function (s, e) { return (e || document).querySelector(s); };
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  var sec = function (v) { if (v < 100) return v.toFixed(v < 10 ? 2 : 1) + " s"; var m = Math.floor(Math.round(v) / 60), q = Math.round(v) % 60; return m + " min" + (q ? " " + q + " s" : ""); };
  var sheet = $(".sheet");
  if (sheet) {
    var G = [["Turning it on", [["Power on, with Fast boot", 16.97, 7.92, "", "Fast boot is an option, off until you choose it in Tweaks: no RedOnion logo, the menu comes sooner. Onion has only its normal start. From the green light to the complete main menu."], ["Power on, with Wi-Fi", 16.97, 8.56, "", "Filmed with a phone, from the green light to the complete main menu. The fastest of three starts for each system. The Miyoo logo takes the first part on both. Onion then waits for the network; RedOnion shows the menu and connects meanwhile."], ["Power on, without Wi-Fi", 13.31, 8.58, "", "The same video, with Wi-Fi off in Settings. One start for each system."]]],
      ["In the lists", [["Open a list of 2,000 games", 0.31, 0.03, "", "A on a console with 2,000 Game Boy games, already opened before. Until the complete list with the first cover. Eight times or more."], ["Next page", 0.29, 0.03, "", "In that list, one page forward, until the new rows and the new cover are there. Eight times or more."], ["Next game", 0.3, 0.01, "", "In that list, one press of Down, until the cover of the next game is there. Seven times or more."], ["The very first opening", 12.16, 0.43, "", "The list of 2,000 games was never opened: the system reads the folder and prepares its index. This happens once, and again when you add games."], ["The same with 5,000 games", 61.8, 1.01, "", "5,000 arcade games with one cover each, never opened before. Until the complete list with the first cover."], ["5,000 games, 15,000 pictures", 298.5, 1.10, "", "The same 5,000 games, with 15,000 pictures in the folder of the covers, as after a full scraping. First opening."], ["Search one word", 3.35, 0.42, "", "One word searched on every console: 7,019 games on the card, 100 found. From START on the keyboard to the results. Five times."]]],
      ["Playing", [["Start a game", 1.76, 0.44, "", "A free Game Boy Advance game. From A in the list to the first picture of the game."], ["Open the GameSwitcher", 1.72, 0.46, "", "MENU while playing, until you see it. Onion saves and closes the game, then opens it. RedOnion opens it over the paused game. Two free games, 40 times or more."], ["Back into the same game", 1.20, 0.12, "", "A in the GameSwitcher, on the game you just left. Onion starts the emulator again, RedOnion ends the pause."], ["Change to another game", 1.20, 0.68, "", "In the GameSwitcher, one step to the right and A: until the first picture of the other game."], ["Leave to the list", 1.71, 0.39, "", "B in the GameSwitcher: the game closes, until the list of games is back."], ["Nine heavy Neo Geo games", 425.5, 120.2, "", "Eight of the largest games and a small one, started one after the other, each from A to the game. The nine waits added up, one round."], ["GameSwitcher from a heavy game", 3.00, 1.08, "", "MENU while one of those nine games is running, until the GameSwitcher is complete. The middle one of the nine."], ["Leave a heavy game", 2.99, 0.96, "", "B in the GameSwitcher: one of those nine games closes, until the list is back. The middle one of the nine."]]],
      ["Applications", [["Themes", 6.20, 0.38, "", "A on the icon in Apps, until the screen is complete."], ["Package Manager", 1.96, 0.60, "", "A on the icon in Apps, until the list is complete. The first time after power on it takes 2.2 s with RedOnion."], ["Tweaks", 1.58, 0.34, "", "A on the icon in Apps, until the screen is complete."], ["Activity Tracker", 1.47, 0.31, "", "A on the icon in Apps, until the list of games is complete."]]],
      ["SD card", [["Files written by six volume presses", 51, 6, " ", "VOL up and down in the menu, three times each: the settings files written are counted. Fewer writes wear the card less."], ["Written while nine Neo Geo games start", 1.41, 0.35, " GB", "What the console wrote to the card while the nine Neo Geo games started, one round."]]]];
    var nh = 0, row = function (r) {
      var d = el("div", "sr"), f = function (v) { return r[3] ? v + r[3] : sec(v); }, x = r[1] / r[2], t = el("div", "tr"), i = el("i"); i.style.width = Math.min(100, r[2] / r[1] * 100) + "%"; t.appendChild(i);
      d.appendChild(el("span", "nm", r[0])); d.appendChild(el("span", "v r", f(r[2]))); d.appendChild(t); d.appendChild(el("span", "v o", f(r[1]))); var y = el("span", "x"); if (r[2] < .05) y.appendChild(el("small", "", "at once")); else if (x < 1.1) y.appendChild(el("small", "", x < 1.03 ? "the same" : "-" + Math.round((1 - 1 / x) * 100) + "%")); else y.textContent = (x < 10 ? x.toFixed(1) : Math.round(x)) + "\u00d7"; d.appendChild(y);
      // How it was timed: read by the balloon at the bottom of the window
      var h = el("span", "how", r[4]); h.id = "how" + (++nh); d.appendChild(h); d.tabIndex = 0; d.setAttribute("role", "group"); d.setAttribute("aria-describedby", h.id);
      d.onmouseenter = function () { if (!tour && matchMedia("(hover: hover)").matches) { held = d; light(); } }; d.onmouseleave = function () { if (held === d) { held = null; light(); } };
      d.onfocus = function () { if (d.matches(":focus-visible")) { held = d; light(); } }; d.onblur = d.onmouseleave;
      d.onclick = function () { closed = false; held = d; light(); }; i.className = "wait"; seen.observe(d); return d;
    };
    // The balloon: the row under the mouse or the finger, else the one nearest to the middle of the window
    var held = null, lit = null, closed = false, tour = 0, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var note = el("div", "note"), nb = el("b"), nt = el("span"), nx = el("button", "", "\u00d7"); nx.setAttribute("aria-label", "Close the explanations"); note.setAttribute("aria-hidden", "true"); nx.tabIndex = -1; note.appendChild(nb); note.appendChild(nt); note.appendChild(nx); document.body.appendChild(note);
    var light = function () {
      var b = list.getBoundingClientRect(), y = innerHeight * .46, on = null, far = 1e9;
      if (!closed && b.top < innerHeight * .6 && b.bottom > innerHeight * .3) { on = held; if (!on) [].forEach.call(list.querySelectorAll(".sr"), function (d) { var c = d.getBoundingClientRect(), k = Math.abs((c.top + c.bottom) / 2 - y); if (k < far) { far = k; on = d; } }); if (tour && goal) on = goal; }
      if (on === upd) on = null;
      if (on !== lit) { if (lit) lit.classList.remove("lit"); lit = on; if (on) { on.classList.add("lit"); nb.textContent = $(".nm", on).textContent; nt.textContent = $(".how", on).textContent; } }
      note.classList.toggle("on", !!on);
    };
    nx.onclick = function () { closed = true; held = null; stop(); light(); };
    var wait = 0; addEventListener("scroll", function () { if (!matchMedia("(hover: hover)").matches && !tour) held = null; if (!wait) wait = requestAnimationFrame(function () { wait = 0; light(); }); }, { passive: true }); addEventListener("resize", light);
    // The bars grow when they come into the window
    var seen = new IntersectionObserver(function (a) { a.forEach(function (e) { if (e.isIntersecting) { [].forEach.call(e.target.querySelectorAll(".tr i, .ub i"), function (x) { x.classList.remove("wait"); }); seen.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    var upd = $(".upd"); if (upd) seen.observe(upd);
    // Play: down the table by itself, a stop on some rows; any scroll, key or press ends it
    var goal = null, play = el("button", "play", "Play"), slide = 0;
    var stop = function () { if (!tour) return; clearTimeout(tour); cancelAnimationFrame(slide); tour = 0; goal = null; play.textContent = "Play"; light(); };
    var to = function (y) { var a = scrollY, t0 = 0; y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight)); cancelAnimationFrame(slide); if (still) { scrollTo({ top: y, behavior: "instant" }); return; } slide = requestAnimationFrame(function f(n) { t0 = t0 || n; var k = Math.min(1, (n - t0) / 750), e = k < .5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2; scrollTo({ top: a + (y - a) * e, behavior: "instant" }); if (k < 1) slide = requestAnimationFrame(f); }); };
    play.onclick = function () {
      if (tour) { stop(); return; }
      var all = [].slice.call(list.querySelectorAll(".sr")), stops = ["Power on, with Fast boot", "The very first opening", "5,000 games, 15,000 pictures", "Start a game", "Open the GameSwitcher", "Nine heavy Neo Geo games", "Themes", "Files written when the volume changes"].map(function (n) { return all.filter(function (d) { return $(".nm", d).textContent === n; })[0]; }).filter(Boolean).sort(function (a, b) { return all.indexOf(a) - all.indexOf(b); }), k = 0;
      closed = false; held = null; play.textContent = "Stop"; play.blur(); if (upd) stops.unshift(upd);
      (function next() { if (k === stops.length) { stop(); return; } goal = stops[k++]; to(goal === upd ? upd.getBoundingClientRect().top + scrollY - 90 : goal.getBoundingClientRect().top + scrollY - innerHeight * .44); light(); tour = setTimeout(next, goal === upd ? 6500 : 1500 + $(".how", goal).textContent.length * 32); })();
    };
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (n) { addEventListener(n, function (e) { if (e.target !== play) stop(); }, { passive: true }); });
    var bar = el("div", "bar"), bs = el("div"), list = el("div"), key = el("div", "key"); key.innerHTML = '<i style="background:var(--c-red)"></i>RedOnion<i style="background:var(--c-onion)"></i>Onion 4.3.1-1'; 
    var fill = function (by) { list.textContent = ""; if (by) { [].concat.apply([], G.map(function (g) { return g[1]; })).sort(function (a, b) { return b[1] / b[2] - a[1] / a[2]; }).forEach(function (r) { list.appendChild(row(r)); }); } else G.forEach(function (g) { list.appendChild(el("h3", "", g[0])); g[1].forEach(function (r) { list.appendChild(row(r)); }); }); };
    ["By moment", "By difference"].forEach(function (n, k) { var b = el("button", "", n); b.setAttribute("aria-pressed", !k); b.onclick = function () { stop(); held = lit = null; [].forEach.call(bs.children, function (c) { if (c !== play) c.setAttribute("aria-pressed", c === b); }); fill(k); light(); }; bs.appendChild(b); });
    bs.appendChild(play); bar.appendChild(bs); bar.appendChild(key); sheet.appendChild(bar); sheet.appendChild(list); fill(0);
  }
  var ses = $("#session");
  if (ses) {
    var two = function (v) { return v.toFixed(v < 10 ? 2 : 1) + " s"; }, body = $("tbody", ses), sums = [0, 0];
    SESSION.forEach(function (x) { sums[0] += x[2]; sums[1] += x[1]; });
    SESSION.forEach(function (x, k) {
      var tr = el("tr"); tr.appendChild(el("td", "", x[0])); tr.appendChild(el("td", "", two(x[2]))); tr.appendChild(el("td", "", two(x[1]))); body.appendChild(tr);
      var bits = [["r", x[2]], ["o", x[1]]].map(function (y) { var i = el("i"); i.style.width = y[1] / sums[1] * 100 + "%"; $(".strip." + y[0], ses).appendChild(i); return i; });
      tr.onmouseenter = function () { bits.forEach(function (i) { i.classList.add("on"); }); }; tr.onmouseleave = function () { bits.forEach(function (i) { i.classList.remove("on"); }); };
    });
    [".r", ".o"].forEach(function (c, k) { $(".sum " + c + " b", ses).textContent = $("tfoot " + c, ses).textContent = sums[k].toFixed(1) + " s"; });
  }
  var duo = $(".duo");
  if (duo) {
    var DO = [["Power on", 1.55, 9.73, "vs-red-menu.webp", "From the end of the Miyoo logo to the complete main menu.\nRedOnion with Fast boot, an option; its normal start, with the logo, takes 2.2 s.\nFrom the green light: 7.9 s and 17.0 s.", "vs-onion-menu.webp", [[99, "vs-boot-red.webp"], [3.76, "vs-boot-oni.webp"]]], ["Search a word", 0.42, 3.35, "app-search-results.webp", "One word, on every console of the card.", "vs-onion-search.webp"], ["Open Themes", 0.38, 6.20, "app-themes.webp", "From the press to the complete screen.", "vs-onion-themes.webp"]];
    var U = [$(".unit.r"), $(".unit.o")], run = 0, cur = DO[0], pick = $(".duo-pick");
    U.forEach(function (u, k) { var bi = new Image(); bi.className = "boot"; bi.alt = ""; bi.src = "assets/shots/" + DO[0][6][k][1]; $(".scr", u).appendChild(bi); var mi = new Image(); mi.className = "boot first"; mi.alt = ""; mi.src = "assets/shots/vs-boot-miyoo.webp"; $(".scr", u).appendChild(mi); $(".dev", u).appendChild(el("i", "key-a")); $(".dev", u).appendChild(el("i", "light")); });
    (function () { var m = $(".unit.o .scr img:not(.boot)"); if (!m) $(".unit.o .scr").appendChild(new Image()); })(); $(".unit.o .scr").appendChild(el("div", "ph", "Here goes the real screen of Onion, taken on the same console"));
    var at = function (t) { [cur[1], cur[2]].forEach(function (e, k) { $(".cap b", U[k]).textContent = Math.max(0, Math.min(t, e)).toFixed(2) + " s"; U[k].classList.toggle("ready", t >= e); U[k].classList.toggle("press", t < .25 && cur !== DO[0]); U[k].classList.toggle("led", cur === DO[0]); U[k].classList.toggle("first", !!cur[6] && t < 0); U[k].classList.toggle("logo", !!cur[6] && t >= cur[6][k][0] && t < e); }); };
    window.vsAt = function (t) { cancelAnimationFrame(run); at(t); };
    var go = function (c) { cur = c; var oi = $(".unit.o .scr img:not(.boot)"); if (c[5]) oi.src = "assets/shots/" + c[5]; oi.hidden = !c[5]; $(".unit.o .ph").hidden = !!c[5]; $(".unit.r .scr img:not(.boot)").src = "assets/shots/" + c[3]; $(".duo-say").textContent = c[4]; cancelAnimationFrame(run); var t0 = 0; run = requestAnimationFrame(function f(n) { t0 = t0 || n; var t = (n - t0) / 1000 - (c[6] ? 1.6 : 0); at(t); if (t < c[2]) run = requestAnimationFrame(f); }); };
    DO.forEach(function (c) { var b = el("button", "", c[0]); b.setAttribute("aria-pressed", c === cur); b.onclick = function () { [].forEach.call(pick.children, function (x) { x.setAttribute("aria-pressed", x === b); }); go(c); }; pick.appendChild(b); });
    go(cur); if (location.hash) { cancelAnimationFrame(run); at(+location.hash.slice(1)); }
    [["2,000 games, opened for the first time", "Onion reads the whole folder while you wait.", "0.4 s", "13.8 s"], ["Ten things you do in an evening", "Only the time spent looking at a screen that is not ready.", "13.1 s", "40.6 s"], ["Nine heavy Neo Geo games", "Started one after the other.", "1.9 min", "7.7 min"]].forEach(function (b) { if (!$(".big3")) return; var d = el("div"), p = el("p", "", b[0]); p.appendChild(el("small", "", b[1])); d.appendChild(p); var s = el("span"); s.appendChild(el("b", "", b[2])); s.appendChild(el("s", "", b[3])); d.appendChild(s); $(".big3").appendChild(d); });
  }
})();

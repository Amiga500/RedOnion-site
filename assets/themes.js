// Theme gallery from the RedOnion-themes index (themes.json), the same
// index the theme downloader reads. Text is set with textContent only.
(function () {
  "use strict";

  var BASE = "https://raw.githubusercontent.com/Amiga500/RedOnion-themes/main/";
  var gallery = document.getElementById("gallery");

  function megabytes(bytes) {
    var mb = bytes / 1048576;
    return mb < 1 ? Math.max(1, Math.round(bytes / 1024)) + " KB" : mb.toFixed(1) + " MB";
  }

  function path(p) {
    return BASE + p.split("/").map(encodeURIComponent).join("/");
  }

  function message(text) {
    gallery.textContent = "";
    var div = document.createElement("div");
    div.className = "empty";
    div.textContent = text;
    gallery.appendChild(div);
  }

  fetch(BASE + "themes.json").then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (index) {
    var themes = (index.themes || []).filter(function (t) {
      return t && typeof t.name === "string" && typeof t.file === "string";
    }).sort(function (a, b) {
      return a.name.localeCompare(b.name);
    });
    if (!themes.length) {
      message("The theme gallery is being prepared: themes will appear here as they are added. " +
        "Until then, RedOnion includes Silky RedOnion, and themes made for Onion work without changes.");
      return;
    }
    gallery.textContent = "";
    var soon = document.getElementById("themes-soon");
    if (soon) soon.hidden = true;
    themes.forEach(function (t) {
      var card = document.createElement("a");
      card.className = "theme";
      card.href = path(t.file);
      if (t.preview) {
        var img = document.createElement("img");
        img.src = path(t.preview);
        img.alt = t.name;
        img.loading = "lazy";
        card.appendChild(img);
      }
      var info = document.createElement("div");
      info.className = "info";
      var name = document.createElement("div");
      name.className = "name";
      var at = t.name.lastIndexOf(" by ");
      name.textContent = at > 0 ? t.name.slice(0, at) : t.name;
      var meta = document.createElement("div");
      meta.className = "meta";
      meta.textContent = (t.author ? "by " + t.author + " · " : "") + (t.size > 0 ? megabytes(t.size) : "");
      info.appendChild(name);
      info.appendChild(meta);
      card.appendChild(info);
      gallery.appendChild(card);
    });
  }).catch(function () {
    message("The theme list could not be loaded. See the RedOnion-themes repository.");
  });
})();

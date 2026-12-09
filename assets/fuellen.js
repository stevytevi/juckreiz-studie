(function () {
  var K = window.KONTAKT || {};
  function offen(v) { return !v || /^\[.*\]$/.test(v); }
  function anzeige(schluessel, v) {
    return schluessel.indexOf("url") !== -1 && !offen(v) ? v.replace(/^https?:\/\//, "").replace(/\/$/, "") : v;
  }

  var M = window.MELDEMAIL = {
    text: function (werte) {
      werte = werte || {};
      var kopf = werte.fragen && K.mail_kopf_fragen ? K.mail_kopf_fragen : K.mail_kopf;
      var z = (kopf || []).slice();
      (K.mail_felder || []).forEach(function (f) {
        var w = (werte[f[0]] || "").replace(/\r?\n/g, "\r\n");
        z.push(f[1] + ":" + (w ? " " + w : ""));
      });
      return z.join("\r\n");
    },
    link: function (werte) {
      return "mailto:" + K.email + "?subject=" + encodeURIComponent(K.betreff || "") +
             "&body=" + encodeURIComponent(M.text(werte));
    }
  };

  function href(art, v) {
    if (art === "mailto") {
      return v === K.email ? M.link() : "mailto:" + v + "?subject=" + encodeURIComponent(K.betreff || "");
    }
    if (art === "tel") return "tel:" + v.replace(/[^\d+]/g, "");
    return v;
  }

  document.querySelectorAll("[data-k]").forEach(function (el) {
    var s = el.getAttribute("data-k"), v = K[s] || "[" + s + "]";
    el.textContent = anzeige(s, v);
    if (offen(v)) el.classList.add("platzhalter");
    var art = el.getAttribute("data-link");
    if (art && el.tagName === "A" && !offen(v)) el.setAttribute("href", href(art, v));
  });

  document.querySelectorAll("[data-href]").forEach(function (el) {
    var v = K[el.getAttribute("data-href")];
    if (offen(v)) { el.classList.add("platzhalter"); el.removeAttribute("href"); }
    else el.setAttribute("href", v);
  });

  document.querySelectorAll("[data-qr]").forEach(function (el) {
    if (offen(K.qr_datei)) {
      el.classList.add("qr-offen");
      el.innerHTML = "<span>QR-Code<br>Datei fehlt</span>";
      return;
    }
    var bild = document.createElement("img");
    bild.src = K.qr_datei;
    bild.alt = "QR-Code zur Webseite " + anzeige("url", K.url);
    el.appendChild(bild);
  });
})();

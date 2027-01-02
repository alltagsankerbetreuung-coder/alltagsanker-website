// Alltagsfels – kleine Helfer für alle Seiten.
// Alle Inhalte sind auch ohne JavaScript sichtbar. Dieses Skript ergänzt nur
// Menü, Schriftgröße, Drucken, Text kopieren und die Formular-Anzeige.

// Zeichen für die Sicherung im Kopf der Seiten: Skript ist geladen
window.alltagsfelsBereit = true;

// Aktuelles Jahr im Fußbereich
document.querySelectorAll(".year").forEach(function (el) {
  el.textContent = new Date().getFullYear();
});

// Was mit einer Frist zu tun hat, verschwindet nach dem letzten Tag von selbst (data-bis="2027-06-30")
document.querySelectorAll("[data-bis]").forEach(function (el) {
  var heute = new Date();
  var tag = heute.getFullYear() * 10000 + (heute.getMonth() + 1) * 100 + heute.getDate();
  if (tag > Number(el.getAttribute("data-bis").replace(/-/g, ""))) el.hidden = true;
});

// Menü auf- und zuklappen (solange die volle Navigation nicht in eine Zeile passt)
var kopf = document.querySelector(".kopf");
var menueKnopf = document.querySelector(".menue-knopf");
var menue = document.getElementById("hauptmenue");
function menueIstOffen() {
  return !!menueKnopf && menueKnopf.getAttribute("aria-expanded") === "true";
}
function menueSetzen(offen, fokusZurueck) {
  if (!menueKnopf || !menue) return;
  // Die Fläche beginnt direkt unter dem Kopf und reicht bis zum unteren Rand
  var flaecheSetzen = function () {
    var unten = Math.max(0, Math.round(kopf.getBoundingClientRect().bottom));
    document.documentElement.style.setProperty("--menue-oben", unten + "px");
  };
  if (offen && kopf) flaecheSetzen();
  menueKnopf.setAttribute("aria-expanded", String(offen));
  menue.classList.toggle("ist-offen", offen);
  document.documentElement.classList.toggle("menue-offen", offen);
  // Passt das Menü nicht ganz (Handy quer, stark vergrößert), die Zeilen über dem Kopf wegschieben
  if (offen && kopf && menue.scrollHeight > menue.clientHeight + 1 && window.scrollY < kopf.offsetTop) {
    window.scrollTo({ top: kopf.offsetTop, behavior: "instant" });
    flaecheSetzen();
    setTimeout(flaecheSetzen, 250); // der Kopf wird danach noch etwas schmaler
  }
  if (offen) {
    var erster = menue.querySelector("a");
    if (erster) erster.focus();
  } else if (fokusZurueck) {
    menueKnopf.focus();
  }
}
if (menueKnopf && menue) {
  menueKnopf.addEventListener("click", function () {
    menueSetzen(!menueIstOffen(), false);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menueIstOffen()) {
      menueSetzen(false, true);
    }
  });
  menue.addEventListener("click", function (event) {
    if (event.target.closest("a")) menueSetzen(false, false);
  });
  // Verlässt der Fokus Menü und Menü-Knopf, schließt das Menü
  [menue, menueKnopf].forEach(function (el) {
    el.addEventListener("focusout", function (event) {
      var ziel = event.relatedTarget;
      if (!menueIstOffen() || !ziel) return;
      if (!menue.contains(ziel) && ziel !== menueKnopf) menueSetzen(false, false);
    });
  });
  // Wird der Knopf unsichtbar (breiteres Fenster), Menü schließen
  window.addEventListener("resize", function () {
    if (menueIstOffen() && menueKnopf.offsetParent === null) menueSetzen(false, false);
  });
}

// Kopf beim Scrollen schmaler, mit Haarlinie
if (kopf) {
  var kopfPruefen = function () {
    kopf.classList.toggle("ist-klein", window.scrollY > 48);
  };
  kopfPruefen();
  window.addEventListener("scroll", kopfPruefen, { passive: true });
}

// Schalter „Schrift größer“: Stufen 1 bis 3, gespeichert, wenn der Browser es erlaubt
var schriftKnoepfe = document.querySelectorAll("[data-schrift]");
function schriftSetzen(stufe) {
  var html = document.documentElement;
  html.classList.remove("schrift-2", "schrift-3");
  if (stufe === "2" || stufe === "3") html.classList.add("schrift-" + stufe);
  schriftKnoepfe.forEach(function (knopf) {
    knopf.setAttribute("aria-pressed", String(knopf.getAttribute("data-schrift") === stufe));
  });
  if (menueIstOffen() && menueKnopf.offsetParent === null) menueSetzen(false, false);
}
if (schriftKnoepfe.length) {
  var gespeichert = "1";
  try {
    gespeichert = localStorage.getItem("alltagsfels-schrift") || "1";
  } catch (e) {}
  schriftSetzen(gespeichert);
  schriftKnoepfe.forEach(function (knopf) {
    knopf.addEventListener("click", function () {
      var stufe = knopf.getAttribute("data-schrift");
      schriftSetzen(stufe);
      try {
        localStorage.setItem("alltagsfels-schrift", stufe);
      } catch (e) {}
    });
  });
}

// „Seite ausdrucken“ – mit data-drucken="id" nur dieser Abschnitt (plus Kontakt im Fuß)
var druckZiel = null;
var mitTouch = "ontouchstart" in window;
function druckTeilAufheben() {
  document.documentElement.classList.remove("druck-teil");
  if (druckZiel) druckZiel.classList.remove("druck-ziel");
  druckZiel = null;
}
document.querySelectorAll("[data-drucken]").forEach(function (knopf) {
  knopf.addEventListener("click", function () {
    druckTeilAufheben();
    var id = knopf.getAttribute("data-drucken");
    var abschnitt = id ? document.getElementById(id) : null;
    if (abschnitt) {
      druckZiel = abschnitt;
      abschnitt.classList.add("druck-ziel");
      document.documentElement.classList.add("druck-teil");
    }
    window.print();
    // Manche Browser feuern „afterprint“ nicht zuverlässig
    if (!mitTouch) setTimeout(druckTeilAufheben, 1000);
  });
});
// Handy und Tablet melden „afterprint“ schon, während das Druck-Fenster noch offen ist (iPhone: WebKit-Fehler 245171).
// Dort gilt die Auswahl deshalb, bis jemand die Seite wieder antippt.
(mitTouch ? ["touchstart", "mousedown", "keydown"] : ["afterprint"]).forEach(function (art) {
  window.addEventListener(art, druckTeilAufheben, true);
});

// „Text kopieren“: data-kopieren="id" legt den Text dieses Kastens in die Zwischenablage
document.querySelectorAll("[data-kopieren]").forEach(function (knopf) {
  var quelle = document.getElementById(knopf.getAttribute("data-kopieren"));
  var meldung = knopf.closest("section").querySelector(".kopiert");
  if (!quelle || !meldung || !navigator.clipboard) {
    knopf.hidden = true;
    return;
  }
  knopf.addEventListener("click", function () {
    navigator.clipboard.writeText(quelle.innerText.trim()).then(function () {
      meldung.textContent = "Kopiert. Fügen Sie den Text jetzt in Ihren Brief oder Ihre E-Mail ein.";
    }, function () {
      meldung.textContent = "Das hat nicht geklappt. Bitte markieren Sie den Text und kopieren Sie ihn selbst.";
    });
  });
});

// Direkter Verweis auf eine Frage, zum Beispiel fragen#steuer: Antwort gleich aufklappen
function frageAufklappen() {
  var ziel = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
  if (ziel && ziel.tagName === "DETAILS") ziel.open = true;
}
frageAufklappen();
window.addEventListener("hashchange", frageAufklappen);

// Beim Drucken alle Antworten der Fragen zeigen, danach wie vorher
var geschlosseneFragen = [];
window.addEventListener("beforeprint", function () {
  geschlosseneFragen = Array.prototype.filter.call(document.querySelectorAll("details"), function (d) {
    return !d.open;
  });
  geschlosseneFragen.forEach(function (d) { d.open = true; });
});
window.addEventListener("afterprint", function () {
  geschlosseneFragen.forEach(function (d) { d.open = false; });
  geschlosseneFragen = [];
});

// Formulare: Telefon oder E-Mail prüfen, Nachricht senden, doppeltes Absenden verhindern.
// Die Nachricht geht an das eigene Website-Formular im Google-Konto der Firma
// (Adresse steht im action-Attribut, Anleitung in werkzeuge/website-formular/).
// Ohne JavaScript schickt der Browser das Formular ganz normal ab.
var FORMULAR_FEHLT = "FORMULAR-NOCH-NICHT-EINGERICHTET";

function knopfSetzen(button, wartet) {
  if (!button) return;
  if (wartet) {
    if (!button.dataset.label) button.dataset.label = button.lastChild.textContent;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    button.lastChild.textContent = " Wird gesendet …";
  } else {
    button.disabled = false;
    button.removeAttribute("aria-busy");
    if (button.dataset.label) button.lastChild.textContent = button.dataset.label;
  }
}

document.querySelectorAll("form.contact-form").forEach(function (form) {
  var mail = form.querySelector('input[type="email"]');
  var telefon = form.querySelector('input[type="tel"]');
  var fehler = form.querySelector(".erreichbar-fehler");
  var sendeFehler = form.querySelector(".senden-fehler");
  var sendeGrund = form.querySelector(".senden-grund");
  var button = form.querySelector('button[type="submit"]');
  var dauert = form.querySelector(".senden-dauert p");
  var hinweisUhr, endeUhr;

  function uhrenAus() {
    clearTimeout(hinweisUhr);
    clearTimeout(endeUhr);
    if (dauert) dauert.hidden = true;
  }

  function erreichbarPruefen() {
    if (!mail || !telefon || !fehler) return true;
    var ok = mail.value.trim() !== "" || telefon.value.trim() !== "";
    fehler.hidden = ok;
    [mail, telefon].forEach(function (feld) {
      if (ok) feld.removeAttribute("aria-invalid");
      else feld.setAttribute("aria-invalid", "true");
    });
    return ok;
  }
  [mail, telefon].forEach(function (feld) {
    if (feld) feld.addEventListener("input", function () {
      if (fehler && !fehler.hidden) erreichbarPruefen();
    });
  });

  function sendenFehlgeschlagen(grund) {
    uhrenAus();
    knopfSetzen(button, false);
    if (!sendeFehler) return;
    if (sendeGrund) sendeGrund.textContent = grund || "";
    sendeFehler.hidden = false;
    sendeFehler.focus();
  }

  form.addEventListener("submit", function (event) {
    if (!erreichbarPruefen()) {
      event.preventDefault();
      (telefon || mail).focus();
      return;
    }
    if (button && button.disabled) {
      event.preventDefault();
      return;
    }
    if (sendeFehler) sendeFehler.hidden = true;
    // Sehr alte Browser: normal absenden, das Formular-Programm zeigt dann selbst eine Danke-Seite
    if (!window.fetch || !window.URLSearchParams || !window.FormData) {
      knopfSetzen(button, true);
      return;
    }
    event.preventDefault();
    knopfSetzen(button, true);
    if (form.action.indexOf(FORMULAR_FEHLT) !== -1) {
      sendenFehlgeschlagen("Das Formular wird gerade eingerichtet.");
      return;
    }
    if (navigator.onLine === false) {
      sendenFehlgeschlagen("Ihr Gerät hat gerade keine Verbindung zum Internet.");
      return;
    }
    // Schlechtes Netz: nach 10 Sekunden einen Hinweis zeigen, nach 60 Sekunden aufhören
    var abbruch = window.AbortController ? new AbortController() : null;
    var zuLangsam = false;
    hinweisUhr = setTimeout(function () { if (dauert) dauert.hidden = false; }, 10000);
    endeUhr = setTimeout(function () {
      zuLangsam = true;
      if (abbruch) abbruch.abort();
    }, 60000);
    var daten;
    try { daten = new URLSearchParams(new FormData(form)); } catch (zuAlt) { uhrenAus(); form.submit(); return; }
    daten.set("antwort", "json");
    fetch(form.action, { method: "POST", body: daten, credentials: "omit", referrerPolicy: "origin", signal: abbruch ? abbruch.signal : undefined })
      .then(function (antwort) {
        if (!antwort.ok) throw new Error("HTTP " + antwort.status);
        return antwort.json();
      })
      .then(function (ergebnis) {
        if (ergebnis && ergebnis.ok === true) {
          uhrenAus();
          window.location.href = new URL(form.getAttribute("data-danke") || "danke", window.location.href).href;
        } else {
          sendenFehlgeschlagen(ergebnis && typeof ergebnis.fehler === "string" ? ergebnis.fehler : "");
        }
      })
      .catch(function () {
        sendenFehlgeschlagen(zuLangsam ? "Die Verbindung ist gerade sehr langsam." : "");
      });
  });
});

// Nach dem Zurückblättern den Senden-Knopf wieder freigeben
window.addEventListener("pageshow", function (event) {
  if (!event.persisted) return;
  document.querySelectorAll("form.contact-form button[type=\"submit\"]").forEach(function (button) {
    knopfSetzen(button, false);
  });
});

// Danke-Seite: Nach einer Bewerbung (danke?bewerbung) die passenden Schritte zeigen
(function () {
  var kunden = document.getElementById("weiter-kunden");
  var bewerbung = document.getElementById("weiter-bewerbung");
  if (!kunden || !bewerbung) return;
  if (/(^|[?&])bewerbung(=|&|$)/.test(window.location.search)) {
    kunden.hidden = true;
    bewerbung.hidden = false;
  }
})();

// Handy: Anruf-Leiste am unteren Rand. Sie erscheint erst nach dem ersten Bildschirm und nur,
// solange keine Telefonnummer und kein Fuß zu sehen ist. Nicht auf Seiten mit Kontaktformular.
(function () {
  var nummern = document.querySelectorAll('main a[href="tel:+4920417230741"]');
  var fuss = document.querySelector("footer");
  if (!nummern.length || !fuss || !document.querySelector(".abschluss, .abschluss-band") || document.querySelector("form.contact-form")) return;
  var leiste = document.createElement("aside");
  leiste.className = "anruf-leiste";
  leiste.setAttribute("aria-label", "Anrufen");
  leiste.innerHTML = '<a class="btn" href="tel:+4920417230741"><svg class="icon" aria-hidden="true" focusable="false"><use href="images/icons.svg#i-telefon"/></svg><span>Anrufen: <span class="nummer">02041 7230741</span></span></a>';
  document.body.appendChild(leiste);
  var geplant = false;
  function pruefen() {
    geplant = false;
    var hoehe = window.innerHeight;
    var feld = document.activeElement && /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName);
    var zeigen = window.scrollY > hoehe * 0.8 && !feld && fuss.getBoundingClientRect().top > hoehe;
    for (var i = 0; zeigen && i < nummern.length; i++) {
      var r = nummern[i].getBoundingClientRect();
      if (r.height && r.bottom > 0 && r.top < hoehe) zeigen = false;
    }
    leiste.classList.toggle("ist-da", zeigen);
  }
  function planen() {
    if (geplant) return;
    geplant = true;
    window.requestAnimationFrame(pruefen);
  }
  window.addEventListener("scroll", planen, { passive: true });
  window.addEventListener("resize", planen);
  document.addEventListener("focusin", planen);
  document.addEventListener("focusout", planen);
  pruefen();
})();

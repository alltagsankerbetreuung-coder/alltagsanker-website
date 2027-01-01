// Alltagsfels – kleiner Rechner auf der Seite „Entlastungsbetrag“.
// Rechnet nur auf dem Gerät: Es wird nichts gespeichert und nichts gesendet.
// Ohne JavaScript fehlt nur der Rechner, alle Beträge und Fristen stehen auch im Text.
(function () {
  "use strict";

  var MONAT_2026 = 131;      // Euro im Monat bis Ende 2026
  var VIERTELJAHR = 393;     // Euro je Vierteljahr ab 2027
  var MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

  // Heute als Zahl, zum Beispiel 20270105 (so lassen sich Tage einfach vergleichen)
  function tagHeute() {
    var d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }

  // Vierteljahr eines Tages: erster Monat, Name und letzter Tag
  function vierteljahr(tag) {
    var jahr = Math.floor(tag / 10000);
    var nr = Math.floor((Math.floor(tag / 100) % 100 - 1) / 3);
    return {
      jahr: jahr,
      nr: nr,
      name: MONATE[nr * 3] + " bis " + MONATE[nr * 3 + 2] + " " + jahr,
      bis: [31, 30, 30, 31][nr] + ". " + MONATE[nr * 3 + 2] + " " + jahr
    };
  }

  // 1572 → „1.572 Euro“, mit festem Leerzeichen, damit Zahl und Euro in einer Zeile bleiben
  function euro(betrag) {
    return String(Math.floor(betrag)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "\u00a0Euro";
  }

  // „1.200“, „1200,50 €“, „ca. 500“ → Zahl, sonst null
  function betragLesen(text) {
    var t = String(text).replace(/ca\.|etwa|rund|euro|eur|€|\s/gi, "");
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) t = t.replace(/\./g, "");
    if (!/^\d+([.,]\d{1,2})?$/.test(t)) return null;
    return Number(t.replace(",", "."));
  }

  // Der Rechner. angaben: { grad, seit, monat, genutzt, betrag }. Ergebnis: { titel, zeilen, saetze, link }, link = Verweis zur Seite „Pflegegrad beantragen“
  function rechne(angaben, heute) {
    var satz = [];
    if (angaben.grad === "kein") {
      return {
        titel: "Ohne Pflegegrad zahlt die Pflegekasse noch nichts.",
        zeilen: [],
        saetze: [
          "Den Pflegegrad beantragen Sie bei Ihrer Pflegekasse. Ein Anruf genügt für den Anfang.",
          "Warten Sie nicht: Geld gibt es frühestens ab dem Monat, in dem Ihr Antrag bei der Pflegekasse ankommt.",
          "Auf Wunsch helfen wir beim Antrag. Bis dahin können Sie unsere Betreuung selbst bezahlen."
        ],
        link: "So beantragen Sie einen Pflegegrad"
      };
    }
    if (angaben.grad === "1" && angaben.seit === "2027") {
      return {
        titel: "Für einen neuen Pflegegrad 1 gibt es den Entlastungsbetrag nicht mehr.",
        zeilen: [],
        saetze: [
          "Haben Sie den Antrag noch 2026 gestellt? Dann fragen Sie Ihre Pflegekasse, was für Sie gilt.",
          "Unsere Betreuung können Sie selbst bezahlen.",
          "Wird es schlechter? Dann können Sie einen höheren Pflegegrad beantragen. Damit gibt es bis zu " + euro(VIERTELJAHR) + " je Vierteljahr."
        ],
        link: "So beantragen Sie einen Pflegegrad"
      };
    }
    if (angaben.grad === "1" && heute > 20280630) {
      return {
        titel: "Für Pflegegrad 1 gibt es den Entlastungsbetrag nicht mehr.",
        zeilen: [],
        saetze: ["Die Übergangszeit ist am 30. Juni 2028 zu Ende gegangen. Unsere Betreuung können Sie selbst bezahlen."]
      };
    }

    var ab = Math.max(heute, 20270101);       // vor Neujahr gilt das Ergebnis ab dem 1. Januar 2027
    var jetzt = vierteljahr(ab);
    var zeilen = [];
    var summe = 0;
    var halbjahr = ab <= 20270630;            // so lange lässt sich Geld aus 2026 noch nutzen

    if (angaben.grad === "1" && angaben.seit === "2026") satz.push("Haben Sie den Bescheid erst 2027 bekommen? Dann fragen Sie Ihre Pflegekasse, ob das auch für Sie gilt.");
    if (halbjahr && angaben.seit !== "2027") {
      var voll = MONAT_2026 * (angaben.seit === "vorher" ? 12 : 13 - angaben.monat);
      var rest = angaben.genutzt === "alles" ? 0 : angaben.genutzt === "teil" ? Math.max(0, voll - angaben.betrag) : voll;
      if (rest >= 1) {
        zeilen.push({ name: "Geld aus 2026", betrag: "bis zu " + euro(rest), bis: "30. Juni 2027" });
        summe += Math.floor(rest);
      }
      if (angaben.genutzt === "unklar") satz.push("Wie viel Geld aus 2026 wirklich noch übrig ist, sagt Ihnen Ihre Pflegekasse. Bitte fragen Sie nach.");
      else if (angaben.genutzt === "teil") satz.push(rest >= 1 ? "Ganz genau weiß Ihre Pflegekasse, was aus 2026 noch übrig ist." : "Aus 2026 ist wahrscheinlich nichts mehr übrig. Ganz genau weiß es Ihre Pflegekasse.");
    }
    if (halbjahr && jetzt.nr === 0) {
      zeilen.push({ name: jetzt.name, betrag: euro(VIERTELJAHR), bis: jetzt.bis });
      summe += VIERTELJAHR;
      jetzt = vierteljahr(20270401);
    }
    zeilen.push({ name: jetzt.name, betrag: euro(VIERTELJAHR), bis: jetzt.bis });
    summe += VIERTELJAHR;

    if (heute >= 20270101) satz.push("Haben Sie in diesem Vierteljahr schon etwas genutzt? Dann ziehen Sie es bitte ab.");
    if (angaben.seit === "2027") satz.push("In dem Vierteljahr, in dem Ihr Pflegegrad beginnt, kann es weniger sein. Das sagt Ihnen Ihre Pflegekasse.");
    if (angaben.grad === "1" && jetzt.bis === "30. Juni 2028") satz.push("Danach gibt es den Entlastungsbetrag mit Pflegegrad 1 nicht mehr.");
    else satz.push("Danach bekommen Sie jedes Vierteljahr wieder bis zu " + euro(VIERTELJAHR) + (angaben.grad === "1" ? ", mit Pflegegrad 1 noch bis zum 30. Juni 2028." : "."));
    return {
      titel: (heute < 20270101 ? "Vom 1. Januar bis zum " : "Bis zum ") + jetzt.bis + " können Sie bis zu " + euro(summe) + " nutzen.",
      zeilen: zeilen,
      saetze: satz
    };
  }

  var form = document.getElementById("rechner-form");
  var kasten = document.getElementById("rechner-ergebnis");
  if (!form || !kasten) return;
  var abschnitt = document.getElementById("rechner");
  var feld = {
    seit: document.getElementById("frage-seit"),
    genutzt: document.getElementById("frage-genutzt"),
    monat: document.getElementById("feld-monat"),
    betrag: document.getElementById("feld-betrag")
  };
  var betrag = document.getElementById("rechner-betrag");

  function gewaehlt(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }

  // Nur zeigen, was zur Antwort davor passt
  function fragenZeigen() {
    var grad = gewaehlt("grad"), seit = gewaehlt("seit");
    feld.seit.hidden = !grad || grad === "kein";
    feld.monat.hidden = seit !== "2026";
    feld.genutzt.hidden = feld.seit.hidden || !seit || seit === "2027" || tagHeute() > 20270630;
    feld.betrag.hidden = gewaehlt("genutzt") !== "teil";
  }

  function fehlerZeigen(kiste, an) {
    var text = kiste.querySelector(".feld-fehler");
    if (text) text.hidden = !an;
  }

  // Erste offene Frage suchen, Hinweis zeigen und hinspringen. Gibt true zurück, wenn alles da ist.
  function vollstaendig() {
    var offen = null;
    ["grad", "seit", "genutzt"].forEach(function (name) {
      var kiste = document.getElementById("frage-" + name);
      var fehlt = !kiste.hidden && !gewaehlt(name);
      fehlerZeigen(kiste, fehlt);
      if (fehlt && !offen) offen = kiste.querySelector("input");
    });
    var zahlFehlt = !feld.genutzt.hidden && !feld.betrag.hidden && betragLesen(betrag.value) === null;
    fehlerZeigen(feld.betrag, zahlFehlt);
    if (zahlFehlt) betrag.setAttribute("aria-invalid", "true"); else betrag.removeAttribute("aria-invalid");
    if (zahlFehlt && !offen) offen = betrag;
    if (offen) offen.focus();
    return !offen;
  }

  // „30. Juni“ nicht am Zeilenende trennen
  function fest(text) {
    return text.replace(/(\d\.) (?=[A-Z])/g, "$1\u00a0");
  }
  function absatz(text, klasse) {
    var p = document.createElement("p");
    if (klasse) p.className = klasse;
    p.textContent = fest(text);
    return p;
  }

  function zeigen(ergebnis) {
    var ziel = document.getElementById("ergebnis-inhalt");
    ziel.textContent = "";
    ziel.appendChild(absatz(ergebnis.titel, "ergebnis-satz"));
    if (ergebnis.zeilen.length) {
      var liste = document.createElement("ul");
      liste.className = "ergebnis-liste";
      ergebnis.zeilen.forEach(function (z) {
        var li = document.createElement("li"), stark = document.createElement("strong"), frist = document.createElement("span");
        stark.textContent = z.name + ": ";
        frist.textContent = fest("nutzbar bis " + z.bis);
        li.appendChild(stark);
        li.appendChild(document.createTextNode(z.betrag + ", "));
        li.appendChild(frist);
        liste.appendChild(li);
      });
      ziel.appendChild(liste);
    }
    ergebnis.saetze.forEach(function (s) { ziel.appendChild(absatz(s)); });
    if (ergebnis.link) {
      var weg = absatz(""), verweis = document.createElement("a");
      verweis.href = "pflegegrad-beantragen";
      verweis.textContent = ergebnis.link;
      weg.appendChild(verweis);
      ziel.appendChild(weg);
    }
    kasten.hidden = false;
    abschnitt.classList.add("hat-ergebnis");
    document.getElementById("ergebnis-titel").focus({ preventScroll: true });
    kasten.scrollIntoView({ block: "nearest" });
  }

  form.addEventListener("change", function () {
    fragenZeigen();
    // Eine neue Antwort: Das alte Ergebnis passt nicht mehr
    kasten.hidden = true;
    abschnitt.classList.remove("hat-ergebnis");
    ["grad", "seit", "genutzt"].forEach(function (name) {
      if (gewaehlt(name)) fehlerZeigen(document.getElementById("frage-" + name), false);
    });
  });
  betrag.addEventListener("input", function () {
    if (betragLesen(betrag.value) === null) return;
    fehlerZeigen(feld.betrag, false);
    betrag.removeAttribute("aria-invalid");
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!vollstaendig()) return;
    zeigen(rechne({
      grad: gewaehlt("grad"),
      seit: feld.seit.hidden ? "" : gewaehlt("seit"),
      monat: Number(document.getElementById("rechner-monat").value),
      genutzt: feld.genutzt.hidden ? "nichts" : gewaehlt("genutzt"),
      betrag: betragLesen(betrag.value) || 0
    }, tagHeute()));
  });

  // Nach „Zurück“ im Browser stehen die alten Antworten noch da
  fragenZeigen();
  window.addEventListener("pageshow", fragenZeigen);
})();

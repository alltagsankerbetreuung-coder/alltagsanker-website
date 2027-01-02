# Alltagsfels Website

Statische Website für Alltagsfels: Alltagsbetreuung für Senioren in Bottrop und Umgebung (z. B. Gladbeck, Gelsenkirchen, Essen). Reines HTML, CSS und etwas JavaScript, keine Fremddienste, keine Cookies.

Die Anleitung für den Inhaber (ohne Technik) liegt in den Projektunterlagen: „Anleitung Website live schalten 2026-11-01.md“.

## Regeln für Änderungen

- Nichts in `main` übernehmen ohne ausdrückliches „übernehmen“ von Julian. Jede Änderung als eigener Zweig mit Änderungsvorschlag.
- Vor jedem Änderungsvorschlag: `python3 werkzeuge/pruefen.py` (muss „Alles in Ordnung“ melden).
- Werberegeln (prüft `pruefen.py` zum Teil automatisch): keine eigenen Preise (Beträge der Pflegekasse ja), keine Umsatzsteuer, „Von der Stadt Bottrop anerkannt“ ja, aber ohne Paragrafen, keine Wochentage, Uhrzeiten, Mindestdauern oder Absageregeln (Ausnahmen: Telefonzeiten „Montag bis Freitag, 8 bis 16 Uhr“ und die Zusage bei Ausfall eines Besuchs), keine Rückmeldezeiten, keine Vertretungsregel, Erfahrung nur als „viele Jahre“, keine Fotos (Zeichnungen ja), keine erfundenen Bewertungen, Zahlen oder Siegel, kein Fahrdienst, keine Zusagen zum Grundkurs, „Januar 2027“ nur für Kunden (Jobs-Seite ohne Startdatum und ohne Lohn), „Mit Pflegegrad“ statt „ab Pflegegrad 2“ (Pflegegrad 1 nur, wenn er schon 2026 bestand) und Selbstzahler, Haushaltshilfe nur „gemeinsam mit Ihnen“, „Ihre Angehörigen“.
- Nie eine Bankverbindung (IBAN) in dieses öffentliche Repo.
- Nichts von fremden Servern laden (Schriften, Bilder, Skripte liegen hier). Keine eingebetteten Skripte oder Styles in den Seiten: Die Sicherheitsregeln (CSP) verbieten das.

## Zum Start

Der Ablauf ist in der Anleitung für den Inhaber beschrieben. Technisch:

1. **Hosting bleibt Vercel, mit Pro-Tarif** (Entscheidung Julian, 01.11.2026). Der kostenlose Hobby-Tarif ist nur für nicht gewerbliche Seiten erlaubt und hat keinen Datenschutzvertrag. Spätestens zum Start Pro buchen. Dann Domain `alltagsfels.de` verbinden (www leitet auf die Adresse ohne www weiter) und unter *Settings → Deployment Protection* von „All Deployments“ auf „Standard Protection“ umstellen: Vorschauen bleiben geschützt, alltagsfels.de wird öffentlich.
2. **Formular:** Google-Apps-Script im Firmenkonto bereitstellen, siehe `werkzeuge/website-formular/LIESMICH.md`. Dann `python3 werkzeuge/angaben-eintragen.py --formular https://script.google.com/macros/s/…/exec`.
3. **Angaben:** `python3 werkzeuge/angaben-eintragen.py --telefon "02041 …" --email kontakt@alltagsfels.de`. Das trägt Telefon und E-Mail auf allen Seiten ein (auch im Google-Datenblock der Startseite).
4. **Handelsregister:** Sobald Alltagsfels eingetragen ist, den Satz zum alten Namen aus `impressum.html` und `datenschutz.html` entfernen.
5. **Google-Sperre aufheben:** `python3 werkzeuge/angaben-eintragen.py --google-freigeben` (ändert `robots.txt` und `vercel.json`).
6. `python3 werkzeuge/pruefen.py --start` muss „bereit zum Start“ melden. Ohne Telefonnummer darf es losgehen. Von Hand: Vercel Pro gebucht? Steht Vercel Inc. auf https://www.dataprivacyframework.gov/list als „Active“? (Die Datenschutzerklärung nennt die Zertifizierung nur „nach eigenen Angaben“; bestätigt, kann das entfallen.)
7. Nach dem Start prüfen: alle Seiten unter https://alltagsfels.de, `www.` leitet auf die Adresse ohne www weiter, Formular mit Testdaten (Anfrage und Bewerbung), Sicherheitsregeln (z. B. securityheaders.com), Vorschaubild in WhatsApp.
8. Danach: Google Search Console (Sitemap `https://alltagsfels.de/sitemap.xml` einreichen), Google-Unternehmensprofil.

Später:

- Nach dem 30.06.2027: Sätze zum Geld aus 2026 aus `kosten.html` und `entlastungsbetrag.html` nehmen (auf der zweiten Seite sind sie ab dann schon unsichtbar), ebenso in `fragen.html` die Frage „Ich habe den Entlastungsbetrag aus 2026 nicht ganz genutzt …“ (sichtbar und im Datenblock) und die Frage „Haben Sie … 2026 schon genutzt?“ samt Rechenweg aus dem Rechner entfernen.
- Zum Jahreswechsel 2027/2028: Beträge und Fristen in `entlastungsbetrag.html` und `entlastungsbetrag.js` für 2028 prüfen, Titel und „Stand“ anpassen, dazu die Leiste „Neu ab 2027“ oben auf der Startseite. Pflegegrad 1 endet am 30.06.2028.
- Einmal im Jahr und nach jedem Hinweis: Anschriften und Telefonnummern der Beratungsstellen in `pflegegrad-beantragen.html`, `betreuung-bei-demenz.html` und `hilfe-fuer-eltern.html` prüfen, „Stand“ anpassen. Nach dem 30.04.2027 können die zwei Sätze zur längeren Wartezeit ganz weg (sie sind ab dann schon unsichtbar).
- Wirtschafts-Identifikationsnummer ins Impressum, falls vergeben. Eine Aufsichtsbehörde muss nicht ins Impressum (geprüft 22.12.2026): Betreuung im Alltag braucht keine Zulassung, die Anerkennung ist nur für die Abrechnung mit der Pflegekasse nötig.
- Stellenangebot: Wenn alle Stellen besetzt sind, „Jobs“ aus Menü und Fußbereich und die Zeile „Wir suchen Verstärkung“ auf „Über uns“ nehmen.

## Struktur

- `index.html`: Startseite (mit Einsatzgebiet und Google-Datenblock)
- `leistungen.html`, `ueber-uns.html`, `kosten.html` (Rechtsstand regelmäßig prüfen), `fragen.html` (mit Google-Datenblock der Fragen)
- `entlastungsbetrag.html` mit `entlastungsbetrag.js`: Fristen und Rechner zum Entlastungsbetrag. Der Rechner rechnet nur im Browser, nichts wird gesendet oder gespeichert
- `pflegegrad-beantragen.html`: Schritte, Mustertext (als E-Mail öffnen, kopieren, als Brief drucken), Pflege-Tagebuch zum Ausdrucken und Beratungsstellen in unseren Städten
- `hilfe-fuer-eltern.html`: für Töchter und Söhne (Anzeichen, Gespräch, erste Schritte, was man eine Alltagshilfe fragen kann). Die Antworten dort (Kündigung, Führungszeugnis, Notfall, Schlüssel, Übersicht) müssen zum Betreuungsvertrag passen, ebenso die gleichen Fragen in `fragen.html`
- `begleitung-zum-arzt.html`: Begleitung zum Arzt und zu Terminen, mit Zettel für den Arzttermin zum Ausdrucken. Die Regel zum Taxi steht auch in `fragen.html`
- `betreuung-bei-demenz.html`: Betreuung bei Demenz, Tipps für den Anfang, Beratungsstellen
- Auf jeder Seite: Was `data-bis="JJJJ-MM-TT"` trägt, verschwindet nach diesem Tag von selbst (`script.js`)
- `kontakt.html`: Kontaktformular; `mitarbeiten.html`: Stellenangebot mit Bewerbungsformular (als „Jobs“ verlinkt)
- `danke.html`: nach dem Absenden (`danke.html?bewerbung` zeigt die Schritte für Bewerber)
- `impressum.html`, `datenschutz.html`, `404.html`
- `style.css`: Gestaltung (Farben, Schriften, Abstände, Druckansicht)
- Oben auf jeder Seite ab Tablet: `kopf-zeile` mit Telefon, Telefonzeiten und „Schrift größer“; am Handy steht beides im Menü. Auf allen Seiten gleich (prüft `pruefen.py`)
- `kopf.js`: im Kopf jeder Seite, setzt die gespeicherte Schriftgröße vor dem Anzeigen (keine Sprünge)
- `script.js`: Menü, „Schrift größer“, Drucken (`data-drucken="id"` druckt nur diesen Abschnitt, mit der Klasse `druck-blatt` ohne Fuß, mit `druck-brief` auch ohne Kopf), „Text kopieren“ (`data-kopieren="id"`), Angaben mit Ablauftag, Formulare (Prüfung „Telefon oder E-Mail“, Senden, Fehlerkasten), Jahreszahl
- `fonts/`: Atkinson Hyperlegible Next (Text und Überschriften) und die Ziffern 0–9 aus Inter (Null ohne Strich), lokal
- `images/`: Logo (`logo-kurz.svg` im Kopf, `logo-kurz-hell.svg` im Fuß, `fels-sonne.svg` Bildzeichen, `logo.svg` für Druckvorlagen), Zeichnungen (Quelltext in `zeichnungen/`), `icons.svg`, `vorschau.png` (1200 × 630 für WhatsApp und E-Mail), App-Symbole
- `sitemap.xml`, `robots.txt`, `site.webmanifest`, `favicon.ico`, `apple-touch-icon.png`
- `vercel.json`: saubere Adressen ohne `.html`, Sicherheitsregeln (CSP und weitere Kopfzeilen) und bis zum Start die Google-Sperre
- `.vercelignore`: was Vercel nicht ausliefern soll (Druckvorlagen, Zeichnungen, Werkzeuge, README)
- `druckvorlagen/`, `zeichnungen/`: Quelltexte für Druck und Bilder, nicht Teil der Website

## Werkzeuge (`werkzeuge/`)

- `pruefen.py`: prüft alle Seiten (Links, Dateien, Pflichtangaben, gleicher Kopf und Fuß, Sicherheitsregeln, Werberegeln, Seitenliste) und listet, was zum Start noch offen ist. Nur Python 3, keine Zusatzpakete.
- `angaben-eintragen.py`: Telefon, E-Mail, Formular-Adresse eintragen und die Google-Sperre aufheben. Mit `--probe` wird nur angezeigt, was sich ändern würde.
- `website-formular/`: das Programm für die Formulare (Google Apps Script) mit Anleitung und Tests (`node werkzeuge/website-formular/test.js`).

## Formulare

Beide Formulare schicken per `fetch` an die eigene Web-App (Google Apps Script im Firmenkonto). Die Web-App prüft die Angaben und schickt sie als E-Mail ins eigene Postfach. Kein Fremddienst, nichts wird gespeichert. Bis die Adresse eingetragen ist, zeigt das Formular beim Absenden einen Hinweis mit der E-Mail-Adresse, und es verlässt nichts die Seite. Dauert das Senden länger als 10 Sekunden, erscheint ein Hinweis mit der Telefonnummer; nach 60 Sekunden bricht es mit einer Meldung ab. Ohne JavaScript wird das Formular normal abgeschickt; dann zeigt Google eine einfache Bestätigungsseite.

## Lokal ansehen

```bash
python3 -m http.server 8000
```

Danach im Browser `http://localhost:8000` öffnen. Saubere Adressen ohne `.html` gibt es nur bei Vercel.

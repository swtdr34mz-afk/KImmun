# HANDOFF – KImmun

## Stand (18.12.2026)
- Web-App (PWA) gegen KI-Tricks, Zielgruppe Laien und ältere Menschen. Kein Build-Schritt, reines HTML/CSS/JS.
- 12 Sprachen: DE, EN, ES, FR, IT, PT, NL, PL, TR, UK, RU, AR (Arabisch von rechts nach links). Neue Sprache = JSON kopieren, übersetzen, in `LANGS` (app.js) und `FILES` (sw.js) eintragen, Cache-Version in sw.js hochzählen.
- 5 Kapitel: PIN & Tastatur, Stimme, Familie & Codewort, Fotos & Finger, Unterschrift. Jede Karte hat Quelle + Realitäts-Stufe (1–3).
- Lernsystem: Check mit 16 Fragen (Score) und Auswertung danach (jede riskante Antwort: warum riskant + was besser, Link zum Kapitel), pro Kapitel Alltagsgeschichte mit „Was würdest du tun?“, Info-Karten, „Mach's jetzt“-Aufgabe, Punkte + Schutzschild-Stufen, Vorlesen (Sprachausgabe des Handys), große Schrift, QR-Code zum Weitergeben, Teilen-Karte, Codewort-Vorschläge (nicht gespeichert).
- Fortschritt nur in localStorage, keine Daten verlassen das Gerät.
- QR-Bibliothek: `vendor/qrcode.js` (qrcode-generator 1.4.4, MIT, Kazuhiko Arase).

## Offene Punkte
- GitHub Pages einschalten (Settings → Pages → Branch `main`, Ordner `/`).
- Übersetzungen (außer DE/EN) von Muttersprachlern prüfen lassen, z. B. per Discord-Aufruf.
- Mehr Kapitel (z. B. Deepfake-Videos, gefälschte Promi-Werbung, Fake-Nachrichten von „Bank/Polizei“, Kinderfotos).
- „Karte des Tages“ / sanfte Erinnerungen, Familien-Modus (Enkel richtet für Oma ein), Druck-Version als Flyer.
- Name/Marke vor großem Start prüfen (erste Suche: keine gleichnamige App gefunden).

## Nächster Schritt
Pages aktivieren, auf dem Handy testen, dann Sprachen + neue Kapitel.

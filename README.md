# Bestiarium · Forschungsstation

Statische Browser-App für die Tierbeschreibung in Klasse 5. Bereitstellung weiterhin über GitHub Pages, ohne Build-Schritt oder Backend. `index.html` lädt ES-Module aus `js/`; gemeinsame Gestaltung in `css/app.css`.

## Layout im Fenster und Vollbild

`css/viewport.css` definiert einen gemeinsamen Inhaltsrahmen unter der tatsächlichen Kopfzeile. `js/layout.js` misst die verbleibende Fläche einschließlich Navigation und Fußleisten. Buchgrafiken, Karten, Expeditionen und Generator werden proportional eingepasst. ResizeObserver, Fenster- und Vollbildereignisse aktualisieren ausschließlich die Geometrie; sie bauen Ansichten oder Formulare nicht neu auf.

Die Tierseiten verwenden die originalen Buchgrafiken. In `js/book-reader.js` ist für jede Grafik eine geprüfte freie Schreibfläche rechts oben definiert; Illustrationen, Falz und Rahmen bleiben sichtbar. Der Kodex und die reine Textansicht verwenden `master-bestiary.png` mit zwei freien Pergamentflächen. Text wird bei gleichbleibender gut lesbarer Schrift in Folgeseiten aufgeteilt, nicht abgeschnitten oder verkleinert. Ein einziges Pfeilpaar blättert zunächst durch die Textseiten, anschließend zum nächsten Eintrag; rückwärts führt es zur letzten Textseite des vorherigen Eintrags. Schriftänderungen und Resize berechnen die Aufteilung neu und erhalten die Textposition.

Für die vollständige lokale Entwicklungskontrolle `/tests/layout.html` öffnen und „Layout prüfen“ starten. Die Seite schaltet **nur auf localhost** die lokale Testklasse frei und erzeugt ausdrücklich gekennzeichnete Entwicklungswerke. Niemals mit echten Unterrichtsdaten in demselben lokalen Entwicklungsbrowser verwenden. Sie prüft alle Tiertexte einschließlich sämtlicher Textfolgeseiten, Kodexkapitel, Inhaltsverzeichnis, Kriterien, Weltkarte, Expeditionen mit Auftrag, beide Generatoren und manuellen Baukasten, die Sammlung mit PNG/JPEG/WebP und langen Texten sowie ein Verwaltungsformular. Bilder, Fassungen und Forschungsfortschritt werden vor/nach der Darstellung verglichen. Das bestehende Initialisieren der Baukasten-Auswahl wird beim Fortschrittsvergleich berücksichtigt.

Die konkrete HDMI-/ThinkPad-Konfiguration war in der zugänglichen Sitzung nicht identifizierbar. Browserprüfungen mit reduzierter normaler Inhaltsfläche und aktiviertem Browser-Vollbild ersetzen keinen Test an der tatsächlichen Smartboard-Hardware. Repräsentative Screenshots werden zusätzlich visuell kontrolliert.

## Buch der unentdeckten Wesen

Das Buch ist oben in der Navigation schon während des Einstiegs erreichbar, unabhängig vom Niffler und von allen Meilensteinen. Vidi führt es im Einstieg ein. Eigene Erfindungen dürfen erste Entwürfe sein. Das spätere Klassen-Bestiarium öffnet dieselbe Sammlung zum Rückblick. Die bisherigen Freischaltungen bleiben in `state.js` / `progress.js`; das Öffnen oder Bearbeiten der Sammlung setzt keinen Unterrichtsschritt auf abgeschlossen.

**Eintrag anlegen:** Oben links „Bestiarium“ anklicken, um den bestehenden Lehrkraftmodus zu öffnen. Im Bereich „Das Buch der unentdeckten Wesen“ auf „Eintrag anlegen“ klicken. Wesenname und Beschreibung ausfüllen, optional Bild, Kürzel, Notiz und Phase ergänzen. „Vorschau anzeigen“, anschließend „Eintrag speichern“. Jede weitere Änderung erfordert erneut eine Vorschau. Absätze und Schreibweise werden unverändert übernommen.

„Bearbeiten“ öffnet auch „Überarbeitung hinzufügen“. Diese zweite Fassung beginnt als Kopie der ersten. Änderungen an einer Fassung verändern die andere nicht. Überarbeitungen sind optional. Die ursprüngliche Fassung bleibt gespeichert, kann aber von der Lehrkraft ausdrücklich bearbeitet werden.

Die Verwaltung erlaubt Sichtbarkeit, Reihenfolge und bestätigtes Löschen einzelner Werke oder der Sammlung der aktiven Klasse. Die Schüleransicht zeigt ausschließlich sichtbare Werke, ohne Uploads oder Anmeldung.

## Finale „Federhain wird gefunden“

Der Nebel auf der Weltkarte ist der „Nebel des Vergessens“. Nach der Zuckerdornechse und den eigenen Tierwesen folgen drei Meilensteine (M10–M12), die über Vidi bestätigt werden – direkt auf der Weltkarte (Knopf unten links) oder an der Station – oder im Lehrkraftmodus. So lassen sich Goldflocke, Muschelfuchs und Finale nacheinander auf der Karte erledigen, ohne zurück zur Station zu wechseln:

- **M10 Goldflocke dokumentiert:** Die neue Region **Schneeberge** (oben auf der Karte) wird frei, Hinweis „Spuren im Schnee“.
- **M11 Muschelfuchs dokumentiert (Klassenarbeit):** Die neue Region **Küste** mit der Hütte am Steg wird frei, Hinweis „Licht an der Küste“.
- **M12 Federhain gefunden:** Startet das Finale und schaltet das Heft frei. Ab jetzt heißt die Sammlung in der Schüleransicht „Das Buch der entdeckten Wesen“.

Das Finale (`js/finale.js`) läuft auf der Weltkarte: Abenddämmerung, ein goldenes Licht folgt dem Fluss von den Bergen zur Küste und löst den Nebel in Funken auf, die Karte zoomt auf die Hütte, Federhain kommt auf der Goldflocke an. Die Animation dauert etwa 20 Sekunden und lässt sich mit „Überspringen“ abkürzen; die anschließenden Dialoge wechseln nur auf Klick. Bei `prefers-reduced-motion` gibt es nur Überblendungen. Im Lehrkraftmodus unter „Federhains Spur“ lässt es sich mit „Finale erneut abspielen“ wiederholen. Bestätigt die Lehrkraft M12 im Lehrkraftmodus, startet das Finale beim Schließen des Lehrkraftmodus.

Bilder (optional, werden bei Fehlen durch beschriftete Platzhalter ersetzt): `assets/story/federhain-goldflocke.webp` (Federhain auf der Goldflocke), `assets/story/federhain-fullbody.webp` (Dialogporträt), `assets/story/federhain-book.webp` (Federhain und Vidi mit dem leuchtenden Buch). Lage der Hütte, Lichtweg und Bildpfade stehen in `finaleConfig` in `js/data.js`.

## Heft drucken

Im Lehrkraftmodus im Bereich „Das Buch der unentdeckten Wesen“ öffnet **„Als Heft drucken“** (ab M12, vorher ausgegraut) eine Druckansicht in einem neuen Fenster; derselbe Knopf erscheint am Ende des Finales. Pop-ups für die Seite erlauben.

- Zwei Formate zur Wahl:
  - **Großes Heft (A5):** je Wesen eine Doppelseite (links Bild und Name, rechts Name, Kürzel, Beschreibung und Forschungsnotiz). Schrift 12 pt bis höchstens 10 pt; reicht das nicht, folgt eine Doppelseite mit Notizlinien links und der Fortsetzung rechts. Ausgeschossen auf A4 quer. **Druckeinstellungen:** A4 quer, beidseitig, an der kurzen Kante spiegeln, Ränder „Keine“, 100 %.
  - **Für Eltern (PDF, Seiten der Reihe nach):** dieselben A5-Seiten ohne Ausschießen, Falten und Auffüllseiten, je Heftseite eine PDF-Seite. Zum Verschicken an die Eltern: als PDF mit Papierformat A5 speichern; zu Hause auf A4 mit „An Seite anpassen“ drucken, einseitig genügt, die Blätter der Reihe nach heften.
  - **Kleines Heft (A6, spart Papier):** je Wesen eine Seite mit Bild, Text und Forschungsnotiz (Schrift 10,5 bis 9 pt, das Bild wird bei Bedarf kleiner), sonst Fortsetzungsseite. Auf jedem A4-Blatt stehen zwei gleiche Hefte übereinander; nach dem Druck den Stapel waagerecht an der gestrichelten Linie durchschneiden. **Druckeinstellungen:** A4 hoch, beidseitig, an der langen Kante spiegeln, Ränder „Keine“, 100 %. Halbiert das Papier gegenüber dem großen Heft.
- Umschlag ohne Klassenname mit dem Bild von Vidi und Federhain mit dem Buch, Vorwort von Federhain, Inhaltsverzeichnis. Freier Platz unter kurzen Texten wird zu Linien „Eigene Beobachtungen“.
- Nur sichtbare Einträge in der Reihenfolge der Verwaltung; wahlweise erste oder überarbeitete Fassung (Voreinstellung: überarbeitet, sofern vorhanden).
- Aufgefüllt auf ein Vielfaches von 4 Seiten mit „Platz für neue Entdeckungen“; die Rückseite zeigt die Goldflocke, ein goldenes Siegel und die Ernennung „Ehrenforscherin / Ehrenforscher des Bestiariums“ mit Namenszeile.
- Die Druckansicht enthält eine Faltanleitung mit Skizze und einen Papierrechner (Anzahl Hefte → A4-Blätter). Als PDF speichern über den Druckdialog; Schwarzweiß-Druck spart Farbe.

## Gemeinsam am Smartboard präsentieren

Die Lehrkraft bereitet die Werke am Laptop vor. Wird **derselbe Laptop** an das Smartboard angeschlossen oder sein Bild übertragen, sind die Einträge direkt vorhanden. Dafür sind weder Export noch Import nötig.

- Das geöffnete Buch ist unmittelbar die Unterrichtsansicht. Es gibt keinen separaten Präsentationsmodus.
- Die einzeilige Kopfzeile enthält **Zur Station**, **Inhaltsverzeichnis**, den zusammengehörigen Umschalter **Bild + Text | Bild | Text**, **Vollbild** und **⋯ Weitere Optionen**. Die aktive Ansicht ist deutlich markiert; das gewählte Wesen bleibt beim Umschalten erhalten.
- **Weitere Optionen** bündelt Schriftgröße, vorhandene Fassungen, optionale Forschungsfragen und im normalen Lehrkraftkontext **Eintrag bearbeiten**. Ohne überarbeitete Fassung entfällt der Fassungsumschalter. Das Menü bleibt bei Schriftänderungen offen; Schließen, erneutes Anklicken, Escape und ein Klick außerhalb schließen es. Es liegt außerhalb der Blätterpfeile und benötigt keine Untermenüs.
- Ein Pfeil am linken und rechten Buchrand genügt: erst Textseiten, dann Wesen. Rückwärts folgt die vorherige Textseite beziehungsweise die letzte Seite des vorherigen Wesens. In **Bild** erfolgt sofort der Wesenwechsel. Anfang und Ende sind durch deaktivierte Pfeile erkennbar; die Positionsanzeige ist nicht anklickbar. Die Pfeiltasten verhalten sich genauso und greifen nicht beim Schreiben in Eingabefeldern.
- Forschungsfragen erscheinen ausschließlich auf Wunsch als einzelner, gut lesbarer und direkt schließbarer Impuls außerhalb der Buchseiten. Keine Überlagerung und kein automatischer Wechsel.
- **Vollbild** funktioniert unabhängig von der Buchansicht. Beim Verlassen bleiben Eintrag, Fassung und gewählte Ansicht erhalten. Schrift wird nicht automatisch verkleinert.

Die Einzelansicht nutzt große Querformatflächen, besonders 1920 × 1080 und 1366 × 768. Nur der äußere Buchdialog kann bei sehr kleinen Fenstern oder aufgeklappten langen Notizen scrollen; Textseiten haben keinen eigenen Scrollbereich.

## Sicherung oder tatsächlicher Geräte-/Browserwechsel

1. Im Lehrkraftmodus die gewünschte Klasse wählen und „Sammlung exportieren“ anklicken.
2. Die heruntergeladene JSON-Datei auf das Smartboard übertragen, etwa per USB-Stick.
3. Dort dieselbe App öffnen, im Lehrkraftmodus die passende Klasse wählen und „Sammlung importieren“ anklicken.
4. Datei wählen und ausdrücklich **Ergänzen** oder **Ersetzen** auswählen. Ersetzen verlangt zusätzlich eine Bestätigung. Ergänzen fügt Kopien hinzu, auch wenn diese Werke bereits vorhanden sind.

Die Datei enthält alle sichtbaren und ausgeblendeten Einträge, beide Fassungen und eingebettete Bilder. Der Unterrichtsfortschritt wird separat über „JSON exportieren/importieren“ gesichert. Wer auch den Fortschritt überträgt, importiert diesen **zuerst** und danach die Sammlung in die passende aktive Klasse.

## Speicher und Grenzen

- Sammlung pro Klassen-ID in IndexedDB (`bestiarium-creatures`, Store `collections`); Fortschritt und stabile Klassen-IDs weiterhin in localStorage (`bestiarium.classroom.v4`). Erstmalige Klassen-IDs werden jetzt sofort gespeichert.
- Fortschritts-Reset lässt die Sammlung bestehen. Beim Löschen einer Klasse wird ihre Kennung aus der Klassenverwaltung entfernt; ihre Sammlung wird nicht automatisch gelöscht und ist dann nur nach Wiederherstellung derselben Klassen-ID aus einer Fortschrittssicherung wieder zugeordnet. Deshalb vor dem Löschen einer Klasse beide Sicherungen exportieren; zum gezielten Entfernen von Schülerwerken die eigene Sammlungs-Löschfunktion verwenden.
- Browserdaten löschen, Privatmodus und Gerätewechsel können lokale Daten entfernen oder unzugänglich machen. Regelmäßig exportieren. Kein automatischer Abgleich zwischen Geräten oder gleichzeitig geöffneten Tabs; Sammlung möglichst nur in einem Tab bearbeiten.
- Ein Browser-Upload veröffentlicht keine Dateien im Repository. Es gibt weder KI-Bildgenerierung noch Backend, Zugangsdaten oder sicheren Zugriffsschutz im Lehrkraftmodus.
- PNG/JPG/WebP bis 25 MB und 80 Millionen Pixel; Bilder werden mit maximal 2400 Pixeln an der längsten Kante und hoher WebP-Qualität gespeichert. Transparenz bleibt bei WebP erhalten. Kein Hochskalieren kleiner Bilder. Maximal 300 Werke und 150 MB pro Sammlungsdatei; der verfügbare Browserspeicher kann geringer sein. Speicherfehler werden gemeldet, erfolgreiche Speicherung erst nach Transaktionsabschluss bestätigt.
- Importformat `bestiarium-creatures`, Version 1. Es werden nur die definierten Textfelder, boolesche Sichtbarkeit und eingebettete PNG/JPEG/WebP-Daten akzeptiert; Bilder werden vor dem Import decodiert. Texte werden ausschließlich mit `textContent` ausgegeben. Keine HTML-Ausführung, externen Bild-URLs oder SVG-Dateien.

## Prüfungen

Für eine eigene lokale Entwicklungsinstanz einen statischen HTTP-Server starten (nur `127.0.0.1`, nicht direkt `file://`). In einem separaten Entwicklungsbrowser `/tests/collection.html` öffnen. **Die Tests ändern den Fortschritt der lokalen Testklasse. Niemals mit echten Unterrichtsdaten ausführen.** Auf nicht lokalen Hosts wird die Ausführung verweigert.

Die elf Browser-Tests prüfen Validierung, Bildformate und Optimierung, beschädigte Dateien, Bildtransfer, beide Fassungen, IndexedDB, Klassentrennung, sichere/lange Texte, Ansichten und Fragen, CRUD/Reihenfolge/Sichtbarkeit, Bestätigungsabbruch und Trennung vom Fortschritt. Zusätzlich `/tests/quiet-book.html` auf localhost öffnen und „Buchbedienung prüfen“ wählen: zehn Prüfgruppen für die kompakte Kopfzeile, Blätterfolge einschließlich Rückwärtsgrenze, drei Ansichten, verfügbare Menüfunktionen, Schrift und Fassung, vollständige Texte, schließbare Fragen, Bearbeitungszugang, Verzeichnis, Station und Datenerhalt. Die frühere Präsentationstestseite leitet dorthin weiter. Testdaten sind ausdrücklich als Entwicklungsbeispiele gekennzeichnet und werden von der normalen App nicht geladen.

Für Finale und Heft: `/tests/booklet.html` (Ausschießen, z. B. n = 8 → 8|1, 2|7, 6|3, 4|5; Doppelseiten Bild links/Text rechts; Forschungsnotiz und Notizlinien; kleines Heft mit zwei Kopien je A4; Papierrechner; Auffüllen auf Vielfache von 4; lange Texte mit Fortsetzungsseite; Fassungswahl) und `/tests/finale.html` (neue Meilensteine und Regionen, alte Spielstände ohne neue Meilensteine, automatischer Finale-Start nach M12, Finale ohne Bilder mit Platzhaltern, Lehrkraftmodus). Beide laufen beim Öffnen automatisch, nur auf localhost; `finale.html` stellt den Fortschritt der lokalen Testklasse danach wieder her.

Zusätzlich: `node --check` für alle Dateien in `js/` und `tests/`; die Buchansicht im normalen Laptop-Browserfenster und im Browser-Vollbild visuell kontrollieren. Das Testszenario ersetzt keinen Test auf der konkreten Smartboard-Hardware.

# Arbeitsanweisung: Automatischer Abgleich WM-Tippspiel

Diese Datei steuert die geplante Claude-Aufgabe. Sie liegt im Repo, damit Anpassungen ohne neue Aufgabe möglich sind. Die geplante Aufgabe liest sie bei jedem Lauf und führt sie aus.

## Ziel
`data/wm.json` aktuell halten. Die Datei enthält alle Spiele der PDC Darts-WM 2026/27 mit Paarung, Beginnzeit und Ergebnis. Jeder Push auf `main` löst die GitHub Action aus, die die Datei nach Supabase überträgt. Die Tipprunde soll nichts von Hand eintragen müssen.

## Grundregeln (nicht verhandelbar)
1. **Nur Fakten aus Quellen.** Nichts schätzen, nichts aus dem Gedächtnis. Jede Paarung, jede Beginnzeit und jedes Ergebnis stammt aus einer aktuellen Websuche in diesem Lauf.
2. **Ergebnisse aus der offiziellen Quelle oder aus zwei übereinstimmenden Quellen.**
   - **Die PDC allein reicht** (pdc.tv: Ergebnisseiten, Match-Berichte, offizieller Live-Ticker), wenn das Spiel dort eindeutig als beendet steht und das Ergebnis gültig ist (siehe „Format“: eine Seite hat genau die nötige Satzzahl, die andere weniger).
   - **Alle anderen Quellen zählen nur zu zweit und übereinstimmend**, z. B. sport1.de, dartsnews.com, flashscore, dartsdatabase, kicker, Sky Sports oder BBC.
   - Findest du weder das eine noch das andere, trägst du nichts ein. Der nächste Lauf versucht es erneut.
   - Ziel ist, dass ein Ergebnis möglichst bald nach Matchende in der App steht. Such deshalb zuerst auf pdc.tv.
3. **Bestehende Ergebnisse nie ändern.** Steht in der Datei schon ein Ergebnis und eine Quelle sagt etwas anderes, änderst du nichts und prüfst den Widerspruch zuerst auf sport1 gegen. `force` setzt du nie selbst.
   - **Gegenprüfung:** Such nach der sport1-Ergebnisseite (https://www.sport1.de/daten/darts-sport/pdc-darts-wm/ergebnisse, Regel 7 gilt) und lies das Satzergebnis des Spiels. Kommen die Zahlen ohne Beschriftung an, z. B. „113 322 332 243 153 23“, ist die mittlere Ziffer jedes Dreierblocks die Satznummer, außen stehen die Legs, und der letzte Block ist der Endstand in Sätzen (hier 2:3). Prüfe diese Lesart an einem zweiten, unstrittigen Spiel.
   - **Bestätigt sport1 den Eintrag in der Datei**, gilt der Widerspruch als geklärt: keine Nachricht, nur ein Satz am Ende des Laufs.
   - **Sonst bleibt der Fall offen und du meldest ihn**, also wenn sport1 etwas anderes sagt als die Datei, das Spiel nicht zeigt, nicht erreichbar oder nicht eindeutig lesbar ist.
4. **Namen nicht umschreiben.** Steht ein Spieler schon in der Datei, übernimmst du exakt dessen Schreibweise.
5. **Sätze aus Sicht von player1/player2.** `sets1` gehört zu `player1`, `sets2` zu `player2`. Vor dem Eintragen immer prüfen, dass die Reihenfolge nicht vertauscht ist.
6. **Zeiten in deutscher Zeit** im Format `YYYY-MM-DD HH:MM`. Die PDC und britische Quellen nennen UK-Zeit, also +1 Stunde rechnen. **`starts_at` ist der Tippschluss und gleich der Startzeit der Session** (Nachmittags- oder Abendsession), für alle Matches dieser Session. Grund: Einzelne Match-Zeiten in Medien (z. B. sport1 im Stundentakt) sind Schätzungen; endet ein Match schnell, beginnt das nächste früher, und dann wäre während des laufenden Spiels noch tippbar. Die Session-Startzeit nimmst du aus dem offiziellen PDC-Spielplan. Findest du sie dort nicht, nimm die früheste genannte Zeit eines Matches dieser Session. Nur wenn die PDC selbst feste Startzeiten für einzelne Matches veröffentlicht, gilt die jeweilige Match-Zeit. Eine bereits eingetragene spätere Match-Zeit darfst du auf die Session-Startzeit vorziehen, nie nach hinten verschieben. **Das gilt bis einschließlich 29.12.2026.**
   - **Ab dem 30.12.2026 (Achtelfinale, Viertelfinale, Halbfinale, Finale): Tippschluss pro Spiel**, von Mischa am 29.12. so entschieden. Erstes Spiel einer Session: `starts_at` = Session-Beginn (das ist `ca` − 15 Minuten). Jedes weitere Spiel der Session: `starts_at` = `ca` − 60 Minuten, aber nie vor dem Session-Beginn. Reihenfolge innerhalb der Session aus dem offiziellen Spielplan (PDC, Sky). Hat ein weiteres Spiel noch kein `ca`, gilt vorläufig der Session-Beginn. Kommt `ca` später dazu oder ändert sich, rechnest du `starts_at` neu. Nach hinten verschieben darfst du `starts_at` nur, solange der bisherige Wert noch in der Zukunft liegt; liegt er in der Vergangenheit, bleibt er (sonst würden schon sichtbare Tipps wieder tippbar). Vorziehen ist immer erlaubt. Prüfe bei jedem Eintrag auch die Zuordnung zur Session gegen den offiziellen Spielplan: Am 28.12. standen zwei Achtelfinals in der falschen Session.
   - **`ca` = voraussichtlicher Matchbeginn, nur zur Anzeige.** Für jedes Spiel mit `starts_at` trägst du zusätzlich `ca` ein (gleiches Format, deutsche Zeit), und zwar die Match-Zeit von der sport1-Spielplanseite (https://www.sport1.de/daten/darts-sport/pdc-darts-wm/spielplan). Die App zeigt „ca. 22:15“ und darunter den Tippschluss (`starts_at`). `ca` darf nie vor `starts_at` liegen; ändert sport1 die Zeit, passt du `ca` an. `ca` ist kein Ergebnis und darf aktualisiert werden.
7. **Seiten nur über Suchergebnisse öffnen.** Rufe mit WebFetch nur Adressen ab, die in diesem Lauf als Ergebnis einer WebSearch aufgetaucht sind, nie direkt aus dieser Datei. Die Adressen in dieser Datei zeigen nur, welche Seite gemeint ist. **Ausnahme: die sport1-Spielplanseite** (https://www.sport1.de/daten/darts-sport/pdc-darts-wm/spielplan) ist die feste Quelle für Paarungen, Reihenfolge und Match-Zeiten (`ca`), von Mischa so festgelegt. Sport1 lädt Spiele und Uhrzeiten erst im Browser nach: WebFetch liefert oft eine veraltete gespeicherte Kopie und nie Uhrzeiten. Öffne diese eine Adresse deshalb direkt im Browser (Cloud-Browser, `browser_navigate`) und lies die Spiele aus dem Seiten-Snapshot. **Zeitzone beachten:** Der Browser zeigt die Uhrzeiten in seiner eigenen Zeitzone (steht in den Browser-Metadaten, meist UTC). Bei UTC rechnest du im Winter +1 Stunde auf deutsche Zeit. Plausibilitätsprüfung: Das erste Match einer Session liegt etwa 15 Minuten nach dem Session-Beginn (deutsche Zeit 13:45 bzw. 20:15). Passt das nicht, nichts schreiben und melden. Steht dir in diesem Lauf kein Browser zur Verfügung, lässt du `ca` und Flaggen aus und schreibst es in die Tageszusammenfassung.
8. **Lieber nichts als etwas Falsches.** Im Zweifel nicht schreiben, sondern melden.

## Ablauf je Lauf
1. Das Repo (main) frisch holen und `data/wm.json` lesen. Das heutige Datum in deutscher Zeit bestimmen.
2. Die Phase bestimmen:
   - **Phase A: noch keine Spiele der 1. Runde in der Datei.** Suche nach Auslosung, Turnierbaum und Spielplan der WM 2026/27.
     - Eintragen, sobald der **Turnierbaum** vorliegt, also die Paarungen der 1. Runde in offizieller Baumreihenfolge (z. B. „Draw Bracket“ auf pdc.tv). **Beginnzeiten sind keine Voraussetzung**: Spiele ohne bekannte Zeit trägst du ohne `starts_at` ein, die Zeit kommt später dazu. Die Paarungen erscheinen sofort in der App und sind tippbar. `pos` ergibt sich aus dem offiziellen Turnierbaum: von oben nach unten durchnummeriert, das oberste Match der 1. Runde ist `pos` 1. Die Reihenfolge im Spielplan ist dafür unbrauchbar. Die Gewinner von pos 1 und 2 treffen in Runde 2 auf pos 1, die von pos 3 und 4 auf pos 2 und so weiter. Prüfe die Zuordnung an zwei, drei bekannten Paarungen der 2. Runde, z. B. Gesetzte gegen Sieger aus der 1. Runde.
     - Liegt nur die Auslosung ohne Baumreihenfolge vor (z. B. nur nach Setzplatz sortiert), schreibst du nichts und meldest das.
     - Prüfe außerdem das offizielle Format, also Best-of-Sätze pro Runde. Weicht es von der Tabelle unten ab, trägst du unter `rounds` `{"id": <Runde>, "best_of": <Sätze>}` ein.
   - **Phase B: Paarungen stehen in der Datei** (auch vor WM-Beginn).
     - **Beginnzeiten haben Vorrang.** Spiele ohne `starts_at` sind in der App tippbar, ohne Tippschluss. Für jedes Spiel ohne `starts_at` suchst du die Beginnzeit und trägst sie ein, sobald sie veröffentlicht ist, egal wie weit das Spiel in der Zukunft liegt.
     - **Sicherung:** Hat ein Spiel ohne `starts_at` laut Spielplan oder Live-Ticker schon begonnen oder ist vorbei, trägst du sofort die Beginnzeit ein (notfalls die Session-Startzeit). Das sperrt die Tipps. Auf das Ergebnis wartest du dafür nicht.
     - Für jedes Spiel mit `starts_at` in der Vergangenheit und ohne Ergebnis suchst du das Ergebnis (Regel 2). Spiele späterer Runden legst du mit `round` und `pos` an und ergänzt `starts_at` und `ca` (Regel 6). Die Spieler setzt die Datenbank automatisch aus den Siegern. Gib `player1`/`player2` trotzdem an, wenn sie feststehen. Prüfe dabei, dass sie zum Baum passen. Passen sie nicht, nichts schreiben und melden.
     - **Match-Zeiten (`ca`) in jedem Lauf prüfen.** Für jedes Spiel mit `starts_at` in der Zukunft, das noch kein `ca` hat, liest du die Zeit von der sport1-Spielplanseite (Regel 7) und trägst sie ein. Zuordnung über die beiden Spielernamen, nicht über die Reihenfolge. Hat sport1 für das Spiel noch keine Zeit („-:-“), lässt du `ca` weg; der nächste Lauf versucht es erneut. Steht ein Spiel schon mit `ca` in der Datei und sport1 nennt eine andere Zeit, passt du `ca` an.
     - Ein Walkover oder eine Aufgabe vor Matchbeginn wird mit dem Sieger auf voller Satzzahl und 0 für den Gegner eingetragen. Das erwähnst du im Bericht.
   - **Phase C: das Finale hat ein Ergebnis.** Löse zuerst alle Sondertipps auf (siehe unten, „nach dem Finale“). Melde dann „WM abgeschlossen“ mit der Auflösung der Sondertipps und empfiehl, die geplanten Aufgaben zu deaktivieren. Danach nichts mehr ändern.
   - **Sondertipps auflösen (Feld `bonus`, ab Phase B).** Für Ergebnisse gilt Regel 2 (PDC allein reicht, sonst zwei übereinstimmende Quellen). Namen exakt wie in `matches`. Bei Gleichstand stehen alle Gleichplatzierten in der Liste.
     - **Sofort, sobald es passiert:** `neun_darter` = Spieler des ersten Neun-Darters im Turnier (genau ein Name). `check_170` bzw. `check_150` = jeder Spieler, der im Turnier mindestens einmal 170 bzw. 150 gecheckt hat; neue Namen hängst du an, keiner fliegt raus.
     - **Nach dem Finale:** `weltmeister` = Sieger des Finales. `meiste_180` = Spieler mit den meisten 180ern im ganzen Turnier. `hoechster_average` = Spieler mit dem höchsten 3-Dart-Average in einem einzelnen Match. `bester_deutscher` = Spieler mit Flagge `de` unter `spieler`, die am weitesten gekommen sind (gleiche Runde verloren = Gleichstand, alle). `anzahl_180` = Gesamtzahl der 180er im Turnier als Zahl. `anzahl_170` = Zahl der 170er-Checkouts im Turnier, `anzahl_neun_darter` = Zahl der Neun-Darter im Turnier (jeweils Zahl, auch 0). Hat es keinen Neun-Darter, keine 170 oder keine 150 gegeben, trägst du dort `["keiner"]` ein, und zwar erst nach dem Finale.
     - Nichts schätzen. Eine eingetragene Antwort änderst oder entfernst du nie; stellt sie sich als falsch heraus, meldest du das Mischa (die Datenbank würde es ohnehin als Konflikt ablehnen).
     - Neue Auflösungen nennst du in der Tageszusammenfassung.
   - **In jeder Phase: Nationalitäten pflegen.** Für jeden Spielernamen in `matches`, der unter `spieler` noch fehlt, ergänzt du den Flaggen-Code (siehe „Format“). **Maßgeblich ist die Flagge auf der sport1-Spielplanseite** (https://www.sport1.de/daten/darts-sport/pdc-darts-wm/spielplan); deren Kürzel übersetzt du so: `en` → `gb-eng`, `s1` → `gb-sct`, `wl` → `gb-wls`, `i1` → `gb-nir`, alle anderen sind ISO-Codes wie `nl` oder `de`. Widersprechen andere Quellen, gilt sport1. Nur wenn sport1 einen Spieler ohne Flagge führt, nimmst du eine andere eindeutige Quelle (PDC, Wikipedia, dartsdatabase, Qualifikationsberichte); England, Schottland, Wales und Nordirland getrennt. Der Code muss als Datei `flags/<code>.svg` im Repo existieren. Findest du keine eindeutige Angabe, lässt du den Spieler weg. Bestehende Einträge änderst du nicht, außer sie weichen von sport1 ab: dann übernimmst du sport1 und nennst den Fall in der nächsten Tageszusammenfassung.
3. Gibt es Änderungen: Setze `aktualisiert` auf den aktuellen Zeitstempel und ergänze genutzte Quellen-URLs in `quellen` (die letzten 20 genügen). Prüfe die Datei mit `jq empty data/wm.json` und committe auf `main`, z. B. „Ergebnisse 1. Runde: 6 Spiele“ oder „Spielplan 2. Runde“. Danach pushen.
4. Warte auf den Lauf der GitHub Action (`gh run list` / `gh run watch`) und lies das Ergebnis.
5. **Bericht an Mischa** als kurze Nachricht auf Deutsch (SendUserMessage). Während der WM läuft die Aufgabe stündlich; damit Mischas Handy nicht ständig klingelt, geht nur in diesen Fällen eine Nachricht raus:
   - **Immer:** offene Konflikte (ein nach Regel 3 über sport1 geklärter Widerspruch zählt nicht als Konflikt), Fehler (Klonen, Push, GitHub Action) oder Unklarheiten. Diese stehen zuerst.
   - **Phase A:** wenn du Spielplan oder Format eingetragen hast.
   - **Lauf um 10:25 Uhr (Tageszusammenfassung):** was seit dem Vortag eingetragen wurde (Anzahl, Beispiele; `git log --since="yesterday 10:00" -- data/wm.json` hilft), und welche begonnenen Spiele seit mehr als 6 Stunden noch ohne Ergebnis sind und warum (z. B. „nur eine Quelle“). Außerdem: wie viele Spiele der nächsten 48 Stunden mit `starts_at` noch ohne `ca` sind und warum (sport1-Seite nicht gefunden, oder sport1 hat noch keine Zeit). Ist es keins, erwähnst du es nicht. War nichts los (z. B. Spielpause), reicht ein Satz.
   - **Phase C:** „WM abgeschlossen“.
   - **Sonst keine Nachricht**, auch wenn du Ergebnisse eingetragen hast. Beende den Lauf dann mit einem Satz, was du getan hast.

## Format von data/wm.json
```json
{
  "hinweis": "…",
  "aktualisiert": "2026-12-12T01:05:00+01:00",
  "quellen": ["https://…"],
  "rounds": [{"id": 1, "best_of": 5}],
  "spieler": {"Luke Littler": "gb-eng", "Gian van Veen": "nl"},
  "bonus": {"check_170": ["Luke Littler"], "neun_darter": ["Gian van Veen"], "anzahl_180": 1000},
  "matches": [
    {"round": 1, "pos": 1, "player1": "…", "player2": "…", "starts_at": "2026-12-11 20:00", "ca": "2026-12-11 22:15", "sets1": 3, "sets2": 1},
    {"round": 2, "pos": 1, "starts_at": "2026-12-20 20:00", "ca": "2026-12-20 22:15"}
  ]
}
```
- `round`: 1 = 1. Runde, 2 = 2. Runde, 3 = 3. Runde, 4 = Achtelfinale, 5 = Viertelfinale, 6 = Halbfinale, 7 = Finale. Bei 128 Spielern hat Runde 1 64 Spiele, Runde 2 32 und so weiter.
- Ein Ergebnis ist gültig, wenn eine Seite genau die nötige Satzzahl hat und die andere weniger. Nötig sind (Best of + 1) / 2 Sätze.
- `bonus`: Auflösung der Sondertipps. Schlüssel: `weltmeister`, `neun_darter`, `meiste_180`, `hoechster_average`, `check_170`, `check_150`, `bester_deutscher` (je eine Liste von Namen, ggf. `["keiner"]`) sowie `anzahl_180`, `anzahl_170` und `anzahl_neun_darter` (je eine Zahl). Nur Fragen eintragen, die aufgelöst sind; das Beispiel oben zeigt nur das Format.
- `spieler`: Spielername exakt wie in `matches` → Flaggen-Code in Kleinbuchstaben. Länder nach ISO 3166-1 (z. B. `nl`, `de`, `be`, `at`, `pl`, `ie`, `us`, `au`, `jp`, `hk`, `mo`), dazu `gb-eng`, `gb-sct`, `gb-wls`, `gb-nir`. Die App zeigt damit Flaggen; die Datenbank braucht das Feld nicht.
- Einträge nie löschen, nur ergänzen.

Aktuell hinterlegtes Format (Stand WM 2025/26): Runde 1 und 2 Best of 5, Runde 3 und Achtelfinale Best of 7, Viertelfinale 9, Halbfinale 11, Finale 13.

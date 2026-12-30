# Architektur — webapp.quiz

Stand: 2026-12-29 · React + TypeScript auf framework-freiem Kern

Diese Datei hält die tragenden Entscheidungen fest und wird bei jeder Architekturänderung mit aktualisiert.
Abgelöste Entscheidungen werden markiert, nicht gelöscht. Aufbau und Werkzeuge folgen `webapp.foldercraft`.

## 1. Zielbild

Zwei oder drei Teams spielen abwechselnd an einem Gerät: Tablet oder Windows-PC, auch ohne Netz. Daneben gibt es ein
kurzes Spiel für alle zusammen. Fragen kommen aus privaten JSON-Sets oder werden in der App gepflegt.

Nicht-Ziel: mehrere Geräte in einem Spiel, Konten, Server, echte Prüfungssicherheit.

## 2. Entscheidungen

| # | Entscheidung | Begründung | Konsequenz |
|---|---|---|---|
| A1 | **Vite + React + TypeScript, Hash-Routen** (`#/`, `#/spiel`, `#/wahrheit`, `#/abzeichen`, `#/verwaltung/…`), `base: './'` | Läuft unter jedem Unterpfad und von der Platte, ohne Server-Konfiguration | GitHub Pages und `file://` brauchen keine Sonderfälle |
| A2 | **Keine UI-, Icon- oder Drag-Bibliothek** | Wenige, klar umrissene Bausteine; jede Abhängigkeit müsste auch offline und in der Einzeldatei funktionieren | Laufzeit: `react`, `react-dom`, `react-router-dom`. Gestaltung in `styles.css`, Symbole in `Icons.tsx`, Töne per WebAudio, Puzzle-Bilder als SVG in `motifs.ts` |
| A3 | **`src/core` ist pur**: kein DOM, kein React | Regeln, Prüfung und Migration sind der wertvolle Teil und so ohne Browser testbar | `src/app` → `src/core`, nie umgekehrt |
| A4 | **Persistenz in `localStorage`**, JSON als Transport | Kein Server, kein Konto | Daten hängen am Browser. Bilder werden vor dem Speichern verkleinert; ein voller Speicher wird in der Verwaltung gemeldet |
| A5 | **`normalizeDoc()` ist der einzige Eingang für fremde Daten** | Mehrere Importwege mit eigener Prüfung driften auseinander | Lehnt neuere Schemata und unbekannte Typen ab, füllt Vorgaben. Bilder nur als `data:`-URL: Fremde Adressen fehlen offline |
| A6 | **Fragensets sind nicht Teil des Repositorys und nicht der App**; die App startet leer. Getrennte Ablagen: Quiz (`teamquiz-doc`), laufendes Spiel, Fortschritt, gemeinsames Spiel | Die Sets sind privat und wechseln, der Code ist es nicht. Spielstände gehören zum Gerät, nicht in den Export | `fragensets/` steht in `.gitignore`. Tests und README-Bilder benutzen `test/fixture.ts`. Beim Hinzufügen ersetzt gleiche `id` den alten Eintrag (`mergeDoc`) |
| A7 | **Ein Brett für alle Zieh-Aufgaben** (`core/board.ts`): Teile liegen im Vorrat und kommen auf Zonen. Eingabe über Pointer Events (`useDrag.ts`) | Zuordnen, Einsortieren, Reihenfolge, Lückentext, Buchstaben und Puzzle unterscheiden sich nur darin, was Teil und Zone ist. HTML5-Drag-and-Drop ist mit Touch unzuverlässig | Neue Zieh-Typen brauchen nur einen Fall in `boardOf()` und ein Layout. Verglichen werden Beschriftungen, nicht Kennungen: Gleiche Buchstaben sind austauschbar. Antippen geht immer als Alternative |
| A8 | **PIN erst nach dem Finalisieren**; „entsperrt“ lebt nur in `AdminLayout` | Beim Erstellen stört eine PIN, beim Spielen schützt sie die Lösungen. Verlassen sperrt sofort | Schutz vor neugierigen Kindern, nicht vor Entwicklerwerkzeugen. Eigener Hash statt `crypto.subtle`, das es ohne HTTPS nicht gibt. Die Sperre wandert im Export mit |
| A9 | **Ein festes Erscheinungsbild**: Hallenboden in der Farbe des Teams, das dran ist; kein dunkler Modus | Die Hintergrundfarbe sagt aus der Entfernung, wer spielt. Diese Bedeutung ginge in einem zweiten Farbschema verloren | Teamfarben hängen an `data-team`; die Verwaltung ist bewusst schlicht |
| A10 | **Offline über einen eigenen Service Worker** (`src/sw/sw-template.js`); der Bau trägt Dateiliste und Prüfsumme ein | Rund 60 Zeilen statt Workbox | Braucht HTTPS oder `localhost`. Neue Dateien unter `public/` brauchen keinen Handgriff |
| A11 | **Zusätzlich eine Einzeldatei** `dist/teamquiz-offline.html` mit eingebettetem Skript, Stil und Schrift | Ein Windows-PC ohne Netz und ohne Node hat keinen Server, und Browser laden von `file://` keine Module nach | `vite.config.ts` bricht den Bau ab, wenn die Datei noch auf eine andere verweist |
| A12 | **Tests ohne Bundler und ohne E2E-Framework**: `node --test` für den Kern, `scripts/ui-check.mjs` steuert das vorhandene Chrome über das DevTools-Protokoll | Geprüft wird genau der Code, der ausgeliefert wird | Nur löschbare Syntax, Importe mit `.ts`, Typen als `import type`. Die Teile von `check:ui` laufen gleichzeitig, jeder in eigenem Chrome |
| A13 | **Gleicher Fragetyp je Runde für alle Teams** | Die Teams sind unterschiedlich alt. Fair ist der Vergleich nur, wenn wenigstens die Aufgabenart gleich ist | `createGame()` wählt zum Typ des ersten Teams passende Fragen der anderen und füllt auf, wenn der Vorrat nicht reicht. Alle Teams spielen immer gleich viele Fragen |
| A14 | **Fehlversuche werden sofort gespeichert**, Anordnung und Joker-Hilfe aus dem Startwert des Spiels abgeleitet | Neu laden darf weder Fehler löschen noch neu mischen | `Turn` trägt `fails`, `helped`, `doubled`; `helpFor()` liefert bei gleichem Startwert dieselbe Hilfe |
| A15 | **„Zwei Lügen, eine Wahrheit“ ist ein eigenes Spiel** (`core/truth.ts`, `TruthPage`), kein Fragetyp. Die Runden stehen als `trios` im selben Set | Alle spielen gemeinsam: keine Teams, keine Joker, kein Einfluss auf Level. Ein Fragetyp müsste all das ausschalten | Eigene Ablage `teamquiz-truth` mit laufender Runde und Rekord. Ein Import bringt beide Spiele mit. Hintergrund: alle Teamfarben |
| A16 | **Fehlerbilder sind eingebaut** (`core/scenes.ts`): Zeichnung und Trefferzonen in einer Datei, im Kern | Prüfung braucht die Zonen, Ansicht die Zeichnung; getrennt gepflegt laufen sie auseinander. Eigene Bildpaare bräuchten einen Zonen-Editor | Eine Frage nennt nur Bild und Anzahl. Der Test prüft, dass sich Zonen nicht überlappen und jede etwas ändert |
| A17 | **Suchsel entsteht aus Wörtern und Startwert** (`core/wordsearch.ts`) | Im Set stehen nur die Wörter; jedes Spiel mischt neu, Neuladen nicht | Falsche Striche zählen nicht als Fehlversuch, wie beim Puzzle (`confirmsItself()`) |
| A18 | **Teams sind drei neutrale Farben** (`orange`, `teal`, `purple`), jede steht für eine Schwierigkeit: Klasse 2, 6 und 9 | Wer in welches Team kommt, entscheiden die Leute vor dem Gerät, nicht die App. Vorher hießen die Teams „Jungs“ und „Mädchen“ | Reihenfolge, Stufe und Namen stehen in `model.ts`. Teams ohne Fragen spielen nicht mit (`teamsWith()`), Sets für zwei Teams gehen also weiter. Neue Teamfarben brauchen Kontrast zu weißer Schrift und Abstand zu den Farben für richtig und falsch |

## 3. Aufbau

```
src/core/          pure Logik
  types.ts         fachliche Typen, hier zuerst nachsehen
  model.ts         Schema, Vorgaben, normalizeDoc(), mergeDoc()
  board.ts         Teile, Zonen, Legen und Tauschen (A7)
  check.ts         ist die Antwort richtig, wie lautet die Lösung
  validate.ts      ist eine Frage vollständig genug zum Spielen
  game.ts          Reihenfolge, Punkte, Serie, Joker
  help.ts          Joker „Hilfe“ je Fragetyp
  scenes.ts        Fehlerbilder samt Trefferzonen (A16)
  wordsearch.ts    Buchstabengitter (A17)
  truth.ts         gemeinsames Spiel (A15)
  rewards.ts       Level, Siege, Abzeichen
  pin.ts           Sperre der Verwaltung (A8)
src/app/pages/     Start, Spiel, Ergebnis, Wahrheit, Abzeichen
src/app/questions/ Darstellung der Fragetypen, Drag & Drop, Puzzle-Bilder
src/app/admin/     Verwaltung hinter der PIN
src/sw/            Vorlage des Service Workers (A10)
scripts/           check-set, ui-check, screenshots, chrome (Treiber)
test/              node:test gegen src/core, fixture.ts mit Demofragen
fragensets/        private Sets, nicht im Git (A6)
```

## 4. Neuer Fragetyp

1. Typ in `types.ts`, Bezeichnung in `labels.ts`, Vorgabe und Einlesen in `model.ts`.
2. `validate.ts`, dazu `boardOf()` (Zieh-Aufgabe) oder `check.ts`, bei Bedarf `help.ts`.
3. Darstellung in `questions/`, Felder in `admin/TypeFields.tsx`.
4. Demofrage in `test/fixture.ts`, Lösungsweg in `solve()` von `scripts/chrome.mjs`.

Fehlt ein Schritt, melden es meist schon `npm run typecheck` oder der Test „the fixture covers every type“.

## 5. Schemaänderungen

`SCHEMA_VERSION` erhöhen und den Migrationsschritt in `normalizeDoc()` ergänzen. Private Sets liegen außerhalb des
Repositorys, alte Fassungen müssen deshalb lesbar bleiben.

- **3** (2026-12-29): Teams `orange`, `teal`, `purple`. Aus `girls` wird `orange`, aus `boys` wird `teal`, auch bei
  Level und Abzeichen. Selbst gewählte Namen bleiben, „Jungs“ und „Mädchen“ nicht. Ein laufendes altes Spiel verfällt.
- **2** (2026-12-28): Typen `spot` und `wordsearch`, Liste `trios`. Sets der Fassung 1 gelten unverändert.

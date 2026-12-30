# Team-Quiz

Ein Quiz für zwei oder drei Teams, zum Zeitvertreib auf dem Sofa oder für die Feier: abwechselnd,
an einem Tablet oder PC. Mit Drag & Drop, Puzzles, Fehlerbildern, Jokern, Serien, Leveln und Abzeichen.
Dazu ein kurzes Spiel für alle zusammen: „Zwei Lügen, eine Wahrheit“.

![Startseite mit drei Teams](docs/bilder/01-start.png)

## So wird gespielt

Die Teams sind nur Farben, wer wohin kommt, entscheidet ihr. Jede Farbe steht für eine Schwierigkeit:

| Team | Fragen etwa für | `team` im Fragenset |
|---|---|---|
| Orange | 2. Klasse | `orange` |
| Türkis | 6. Klasse | `teal` |
| Lila | 9. Klasse, um die 15 Jahre | `purple` |

Die Teams wechseln sich ab. Pro Runde bekommen alle denselben Fragetyp, jedes Team auf seinem Niveau.
Hat ein Team keine Fragen, spielen die anderen zwei. Die Namen lassen sich in der Verwaltung ändern.


- **Wiederholen erlaubt:** Eine falsche Antwort zählt als Fehlversuch und kostet Punkte: 100, 60, 30, dann 10.
  Auf Wunsch gibt es nur 1, 2 oder 3 Versuche.
- **Serie:** Wer Fragen hintereinander beim ersten Versuch löst, bekommt bis zu 50 Bonuspunkte.
- **Goldfrage:** Jede fünfte Runde zählt für alle Teams doppelt.
- **Joker:** Jedes Team hat je einmal „doppelte Punkte“ und „Hilfe“.
- **Level und Abzeichen** bleiben über die Spiele hinweg erhalten.
- **Vorlesen:** Der Lautsprecher liest die Frage vor, sofern das Gerät eine deutsche Stimme hat.

Ein unterbrochenes Spiel lässt sich auf der Startseite fortsetzen.

| Zuordnen per Drag & Drop | Puzzle |
|---|---|
| ![Zuordnen](docs/bilder/02-zuordnen.png) | ![Puzzle](docs/bilder/03-puzzle.png) |

| Fehlerbild | Suchsel |
|---|---|
| ![Fehlerbild](docs/bilder/08-fehlerbild.png) | ![Suchsel](docs/bilder/09-suchsel.png) |

Statt zu ziehen kann man auch tippen: erst das Teil, dann das Ziel.

**Fragetypen:** Auswahl (eine oder mehrere Antworten), Stimmt das?, Rechnen, Schätzen, Zuordnen, Einsortieren,
Reihenfolge, Lückentext, Buchstabensalat, Puzzle (sechs eingebaute oder eigene Bilder), Fehlerbild (sechs eingebaute Bilder), Suchsel.

## Zwei Lügen, eine Wahrheit

Drei ähnliche Sätze, nur einer stimmt. Alle raten gemeinsam, bis zu zehn Runden lang. Sofort durchschaut bringt
100 Punkte, nach einer geglaubten Lüge noch 40. Der Rekord bleibt gespeichert.

![Zwei Lügen, eine Wahrheit](docs/bilder/10-wahrheit.png)

## Fragensets

Die App enthält **keine Fragen**. Sie werden als JSON-Datei importiert, beim ersten Start direkt auf der Startseite,
später unter *Verwaltung → Daten*. Dort lassen sie sich auch exportieren. Sind schon Fragen da, kannst du neue
hinzufügen oder die alten ersetzen.

Der Ordner `fragensets/` ist für eigene Sets gedacht und wird von Git ignoriert. `npm run check:set` prüft alle Sets darin.

`trios` sind die Runden von „Zwei Lügen, eine Wahrheit“ und dürfen fehlen. Kleinstes Beispiel (alle Felder: `src/core/types.ts`):

```json
{
  "questions": [
    {
      "id": "farben-1", "team": "orange", "grade": 2, "type": "choice", "subject": "Farben",
      "prompt": "Welche Farbe entsteht aus Blau und Gelb?",
      "answers": [{ "text": "Grün", "correct": true }, { "text": "Rot" }, { "text": "Lila" }]
    }
  ],
  "trios": [
    {
      "id": "zeit-1", "topic": "Zeit", "truth": "Eine Stunde hat 60 Minuten.",
      "lies": ["Eine Stunde hat 100 Minuten.", "Eine Stunde hat 24 Minuten."]
    }
  ]
}
```

## Verwaltung und PIN

Der Knopf oben rechts auf der Startseite führt zur Verwaltung: Fragen anlegen, ändern, abschalten, mit Vorschau zum Ausprobieren.

![Editor mit Vorschau](docs/bilder/07-editor.png)

Sind alle Fragen fertig, **finalisierst** du das Quiz unter *Quiz & PIN*. Danach braucht die Verwaltung die PIN, das Spielen nicht.
Verlässt du die Verwaltung, ist sie sofort wieder gesperrt.

Die PIN hält Kinder von den Lösungen fern, ist aber kein echter Schutz vor Leuten mit Technikwissen.
PIN vergessen? Browserdaten der Seite löschen und ein Set importieren, das **vor** dem Finalisieren exportiert wurde.
Level und Abzeichen gehen dabei verloren.

## Auf Tablet und PC bringen

**Windows-PC, ganz ohne Internet:** `npm run build` erzeugt `dist/teamquiz-offline.html`. Diese eine Datei auf den PC
kopieren, doppelklicken, Fragenset importieren.

**Tablet:** Die Seite muss einmal über HTTPS geöffnet werden, zum Beispiel über GitHub Pages (siehe unten).
Danach läuft sie auch offline. Am besten „Zum Startbildschirm hinzufügen“: Dann startet sie im Vollbild, und
der Browser räumt die Daten nicht so schnell weg.

Fragen, Spielstände und Level liegen nur im jeweiligen Browser, nichts wird hochgeladen.

## Entwickeln

Node.js ab 22.18:

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # Regeln und Datenmodell
npm run build        # dist/ samt Offline-Datei
npm run preview      # dist/ ausliefern, danach in einem zweiten Terminal:
npm run check:ui     # spielt das Quiz im echten Chrome durch
```

Ein Push nach `master` veröffentlicht über `.github/workflows/pages.yml` auf GitHub Pages. Dafür einmalig in den
Repository-Einstellungen unter *Pages* „GitHub Actions“ wählen.

Lizenz: GPL-3.0. Die Schrift Fredoka steht unter der SIL Open Font License (`src/app/fonts/OFL.txt`).

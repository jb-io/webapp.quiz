# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Sprache: Code und Kommentare auf Englisch, UI-Texte und Dokumentation auf Deutsch.

## Befehle

```bash
npm run dev                                 # http://localhost:3000
npm run build                               # tsc --noEmit && vite build -> dist/
npm run typecheck                           # node --test merkt Typfehler nicht
npm test                                    # node:test, nur src/core
node --test --test-name-pattern="streak"    # einzelne Tests
npm run check:set                           # prüft alle Sets in fragensets/
npm run preview                             # dist/ ausliefern, nötig für die beiden nächsten
npm run check:ui -- fragensets/x.json       # spielt im echten Chrome; ohne Datei mit Demofragen
npm run screenshots                         # Bilder der README
```

`check:ui`: `PARTS=tablet,pin` wählt Teile aus, `SHOTS=<ordner>` legt Bilder jedes Fragetyps ab (dauert länger).

## Regeln

- **Fragensets gehören nie ins Git** (A6), auch nicht in Tests, Doku oder Screenshots. Dafür gibt es `test/fixture.ts`.
- **`Architecture.md` bei jeder Architekturänderung im selben Schritt aktualisieren.** Der Code verweist auf die Nummern (A1, A2, …).
- **`src/app` → `src/core`, nie umgekehrt.** `src/core` und `test/` laufen ohne Bundler: Importe mit `.ts`,
  nur löschbare Syntax (keine Enums), Typen als `import type`.
- **Keine neuen Laufzeitabhängigkeiten, nichts von fremden Servern laden** (A2, A10): Es muss offline und als Einzeldatei laufen.
- Fremde Daten nur über `normalizeDoc()` (A5). Ob eine Antwort stimmt, entscheidet nur `core/check.ts`.
- Bedienung immer für Finger und Maus prüfen. Die Touch-Emulation von Chrome verschluckt den ersten Tipp nach einem
  Ziehen auch auf leeren Seiten; `scripts/chrome.mjs` gleicht das aus, es ist kein Fehler der App.

Weg für neue Fragetypen: `Architecture.md`, Abschnitt 4.

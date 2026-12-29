# Orbit Cadet Pinball

Flipper mit drei Tischen für den Browser: **Orbit Cadet** (Weltraum), **Heartbreak Hotel** und **Wilde Natur**. Der erste folgt dem Spielprinzip von „3D Pinball – Space Cadet" aus Windows XP. Läuft auf Handy, Tablet und PC, ohne Build-Schritt.

## Starten

```sh
python3 -m http.server 8080     # dann http://localhost:8080 öffnen
```

Ein Doppelklick auf `index.html` reicht nicht: Browser laden JavaScript-Module nur über HTTP.

**Online stellen:** Der Ordner ist eine statische Website. Bei GitHub: *Settings → Pages → Deploy from a branch*. Auf dem Handy danach „Zum Startbildschirm hinzufügen" – das Spiel läuft dann im Vollbild und offline.

## Steuerung

| | Handy | Tastatur |
|---|---|---|
| Flipper | linke / rechte Bildhälfte | `Y` / `-` (Position wie `Z` / `/` bei XP), Pfeile, Umschalt, `A` / `D` |
| Kugel starten | Knopf halten, loslassen | Leertaste halten, loslassen |
| Tisch stoßen | Pfeilknöpfe | `X`, `.`, `↑` |
| Pause / neues Spiel | Pauseknopf | `P` / `F2` |

## Aufbau

| Datei | Inhalt |
|---|---|
| `js/table.js` | Geometrie: Wände, Ziele, Bumper, Rampe, Lampen (Physik *und* Grafik lesen dieselben Daten) |
| `js/physics.js` | Kugelphysik mit 1000 Schritten pro Sekunde |
| `js/kit.js`, `js/core.js` | Baukasten und Spielkern aller Tische |
| `js/boards/` | neue Tische: Geometrie und Regeln (`hotel.js`, `nature.js`), Grafik (`*-art.js`), Auftragssystem (`quest.js`), Verzeichnis (`index.js`) |
| `js/rules.js` | Weltraumtisch: Missionen, Ränge, Punkte, Boni, Spielerwechsel |
| `js/render.js`, `js/art.js` | 3D-Darstellung (Three.js) und gezeichnete Tischgrafik |
| `js/online.js`, `js/config.js` | weltweite Bestenliste und ihre Zugangsdaten |
| `js/audio.js` | synthetisierte Klänge und Musik |
| `js/main.js` | Eingabe, Menü, Bestenliste |

## Weltweite Bestenliste (Supabase)

1. Auf [supabase.com](https://supabase.com) ein Projekt anlegen.
2. *SQL Editor* öffnen, den Inhalt von [`supabase/setup.sql`](supabase/setup.sql) einfügen, *Run*.
3. Projekt-URL und **Publishable key** in [`js/config.js`](js/config.js) eintragen. Niemals den Secret key.

Jeder Tisch hat seine eigene Liste. Nach einem Update mit neuen Tischen Schritt 2 noch einmal ausführen; vorhandene Einträge bleiben erhalten.

Ohne Eintrag bleibt es bei der Liste auf dem Gerät. Die Tabelle ist per Row Level Security gesperrt; Lesen und Eintragen gehen nur über zwei geprüfte Funktionen. Da das Spiel im Browser läuft, sind erfundene Punkte trotzdem nicht völlig auszuschließen. Einträge löschst du im *Table Editor*.

## Tests

```sh
node tests/sim.mjs 30     # Bot spielt 30 Partien: nichts hängt, jedes Element ist erreichbar
node tests/flow.mjs v     # Spielfluss: Ballzeit, Verlustwege, Ereignisse je Kugel
node tests/drop.mjs       # Taschen-Suche: Bleibt irgendwo eine Kugel hängen?
node tests/stamp.mjs      # vor jedem Veröffentlichen: Cache-Version setzen
node tests/tische.mjs hotel v   # neue Tische (hotel, nature): Schusskarte, Bot, Aufträge
node tests/fuzz.mjs       # Belastungstest: Wände, Regeln, Fehlerfälle
node tests/shots.mjs      # Schusskarte der Flipper
node tests/masse.mjs hotel 25 0 > a.json; node tests/masse.mjs bericht a.json   # Massentest: ganze Spiele in drei Spielstärken, wiederholbar
node tests/auswurf.mjs    # Auswürfe: Jede Kugel kommt spielbar zurück
node tests/ui.cjs         # UI-Härtetest (braucht Playwright): Displaygrößen, defekter Speicher, Neuladen, Grafikverlust …
```

## Herkunft

Regeln und Punktwerte orientieren sich am Verhalten des Originals, nachgelesen in der Dekompilierung [k4zmu2a/SpaceCadetPinball](https://github.com/k4zmu2a/SpaceCadetPinball). Code, Tischlayout, Grafik, Texte und Klänge sind neu; es sind keine Dateien des Originals enthalten. Fremdanteile: Three.js (MIT), Schriften Chakra Petch und DSEG (OFL), Lizenzen liegen bei.

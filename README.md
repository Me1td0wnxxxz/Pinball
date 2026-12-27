# Orbit Cadet Pinball

Weltraum-Flipper für den Browser, nach dem Spielprinzip von „3D Pinball – Space Cadet" aus Windows XP. Läuft auf Handy, Tablet und PC, ohne Build-Schritt.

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
| `js/rules.js` | Missionen, Ränge, Punkte, Boni, Spielerwechsel |
| `js/render.js`, `js/art.js` | 3D-Darstellung (Three.js) und gezeichnete Tischgrafik |
| `js/audio.js` | synthetisierte Klänge und Musik |
| `js/main.js` | Eingabe, Menü, Bestenliste |

## Tests

```sh
node tests/sim.mjs 30     # Bot spielt 30 Partien: nichts hängt, jedes Element ist erreichbar
node tests/shots.mjs      # Schusskarte der Flipper
node tests/ui.cjs         # UI-Härtetest (braucht Playwright): Displaygrößen, defekter Speicher, Neuladen, Grafikverlust …
```

## Herkunft

Regeln und Punktwerte orientieren sich am Verhalten des Originals, nachgelesen in der Dekompilierung [k4zmu2a/SpaceCadetPinball](https://github.com/k4zmu2a/SpaceCadetPinball). Code, Tischlayout, Grafik, Texte und Klänge sind neu; es sind keine Dateien des Originals enthalten. Fremdanteile: Three.js (MIT), Schriften Chakra Petch und DSEG (OFL), Lizenzen liegen bei.

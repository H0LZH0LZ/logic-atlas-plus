# CLAUDE.md – LogicAtlas+

Nachschlagewerk für klassische Chips und Bauelemente (Name auf der Seite: „LogicAtlas+“, ohne Versionsnummer): Anschlussbild (Draufsicht) mit Innenschaltung, zweisprachig DE/EN,
mit Live-Simulation. Live: https://h0lzh0lz.github.io/logic-atlas-plus/ (GitHub Pages über `.github/workflows/pages.yml`).

## Aufbau
| Datei | Inhalt |
|---|---|
| `index.html` | **Erzeugt** – nie direkt bearbeiten. Eine Datei, CSS und JS inline |
| `src/shell.html` | Seitengerüst, CSS, statische Abschnitte (Projekt, „Allgemeine Informationen“ mit Kennzahlen, Links, Lesen und Ausprobieren, Legende beider Normen, Herkunft) |
| (Abschnitt 7) | `app.js` setzt dort zusätzlich 7.1 Widerstände (`#rcalc`, Farbcode-Rechner mit nächstem E-Reihen-Wert), 7.2 Kondensatoren (`#ccalc`, Aufdruck ↔ Wert), 7.3 Spulen (`#lcalc`, SMD-Code und Farbringe in µH, X_L) und nach den Dioden „Leuchtdioden“ (`#ledcalc`, Kennlinie und Vorwiderstand, danach die Bauteile der Gruppen `led` und `seg`) ein; nach den Widerständen das Unterkapitel „Veränderbare Widerstände“ (Gruppe `pot`: Potis, Trimmer, NTC, PTC, LDR). Pegelwandler (`lvl`) stehen in Abschnitt 4. Abschnitt 8 (Baureihe `brd`, „Mikrocontroller-Boards“): Arduino (`ard`), ESP8266 (`esp8266`), ESP32 (`esp32`), Raspberry Pi (`rpi`), STM32 (`stm`); innerhalb einer Gruppe nach Leistung des Chips aufsteigend (ESP32-Familie nach CoreMark laut Espressif-Datenblatt: C3 < C6 < S2 < C5 < ESP32 < S3), bei gleichem Chip nach Displaygröße (ohne Display zuerst) |
| `src/data.js` | `SERIES`, `CATS`, `CHIPS` – alle Chipdaten (Format steht oben in der Datei) |
| `src/fz.js` | **Erzeugt** von `tools/fritzing_import.js <fritzing-parts> <svgo>`: Board-Grafiken aus der Fritzing-Bibliothek (CC BY-SA 3.0, Logos entfernt) mit Pinpositionen; `drawFz` in `render.js` setzt die Kästchenreihen an die Pins. Boards ohne Fritzing-Vorlage (ESP-01, C3 SuperMini, DevKitC, LCD-Boards) zeichnet `tools/boards_zeichnen.py` im Fritzing-Stil nach `src/fzx.js` (`k` = Maßstab, `side` = alle Pins an einer Kante). Die Board-Grafiken sind Abbildungen mit eigenen Farben (Ausnahme von der Regel „Farben nur über CSS-Variablen“). Keine Logos übernehmen. |
| `src/render.js` | SVG-Zeichner: verdrahtete Gatter (`g`), Funktionsblöcke (`e`) mit Leitungen zu den Pins, Busse; `DRAW[id]` = eigene Innenschaltung nach Datenblatt (z. B. 555 mit Spannungsteiler, Komparatoren, Flipflop, Entladetransistor; 74121 mit ODER, UND mit Schmitt-Trigger, Monoflop, Rint), wenn Blöcke die Schaltung nicht treffen. Hilfen: `sch.gate` (Gatter DE/EN an beliebiger Stelle), `sch.bus` (Sammelleitung mit Abzweigpunkten), `sch.res`, `sch.tri`, `hLines()` (freie Höhe für waagrechte Leitungen); Maße je Chip über `Object.assign(fn,{P, extra, bw})` |
| `src/pins.js` | Spalte „Funktion“ der Pinbelegung: Gatter automatisch, sonst Regeln je Funktionsgruppe, Wörterbuch und Sonderfälle `PF_CHIP` |
| `src/sim.js` | Verhaltenssimulation für Blöcke (`SIM[id] = {i: Eingänge, f: (I,S,R,F) => Ausgänge}`) |
| `src/app.js` | Abschnitte erzeugen, Menü, Auf-/Zuklappen, spy(), Sprache/Darstellung, Suche (Nummer und Funktion) |
| `sw.js` | Service Worker für Offline-Nutzung (Seite netzwerk-zuerst, Schriften aus dem Speicher, `version.json` nie gecacht); der Pages-Workflow kopiert ihn mit |
| `src/build.py` | `python3 src/build.py` → schreibt `index.html` und `version.json` (Inhalts-Hash; die Seite prüft ihn jede Minute und beim Zurückkehren in den Tab, lädt bei neuer Version selbst neu und springt an dieselbe Stelle) |
| `tools/spice_check/` | Abgleich der analogen Simulation (Transistoren, MOSFETs, Dioden) mit BetterSPICE/ngspice und Herstellermodellen, Anleitung in `README.md` dort |
| `tools/schaltbild_check.py` | Prüft alle Schaltbilder (DE/EN) auf Mini-Knicke, übereinanderliegende Leitungen, Leitungen durch Pinbeschriftungen und überlappende Texte |
| `PRUEFPROTOKOLL.md` | Ein Eintrag pro Prüfung bzw. neuem Chip |

Nach jeder Änderung in `src/`: `python3 src/build.py`, dann `index.html` und `version.json` mit committen.

## Chipdaten (Kurzfassung, Details in `src/data.js`)
- `p`: Pinnamen ab Pin 1, `|`-getrennt, `~` = low-aktiv (Überstrich). Standard DIP, Draufsicht.
- `pk` (optional): Bauform-Text. Zweireihige Gehäuse (SOIC, TSSOP …) werden wie DIP gezeichnet. `TO-220`, `TO-220-5`, `TO-92`,
  `SOT-223`: Vorderansicht, Pin 1 links (`drawRow`), `tab` = Anschluss der Kühlfahne. `Board`/`Modul`: Draufsicht mit
  Stiftleisten (`drawBoard`), `hd:[[Kante L|R|T|B (L2… innere Reihe), Anzahl, "Name de§en"], …]` verbraucht `p` der Reihe nach (optional 4. Element `[erste, letzte]` = Pinnummern des Boards, sonst je Leiste ab 1; Bestückungsdruck gleich nummerieren),
  `usb`/`ant` = Kante, `usbt` = `B|mini|micro|C|A` (Buchse bzw. Stecker in Draufsicht, `usbTop`), `usbq`/`dcq` = Lage an der Kante (Anteil), `mm` = [Breite, Höhe] in Zeichenlage für das Seitenverhältnis; Bestückung je Board in `ART` (`render.js`: dip, qfp, qfn, reg, cap, xtal, led, SMD, icsp, btn, mod, lcd …), `dc` = Hohlbuchse, `btn` = Taster, `can` = Funkmodul mit Abschirmblech (`mcu` = Modulname), `pcb:"k"` = schwarze Platine, `mcu` = Hauptchip. Doppelleisten werden beide nach außen beschriftet (innere Reihe um eine halbe Teilung versetzt, keine Linie über die Platine). Bausteine in anderer Bauform gehören in die Baureihe `mod` (Abschnitt 7, optisch abgesetzt), Boards in die Baureihe `brd` (Abschnitt 8).
- Diskrete Halbleiter (Baureihe `mod`, Gruppen `diode`, `bjt`, `fet`): `sym` = `npn|pnp|nmos|pmos|diode|zener|schottky`, Pinnamen sind
  Rollen (E/B/C, G/D/S, A/K), `pk` `TO-92|TO-220|SOT-223|SOT-23|TO-3|SOIC-8|DO-35|DO-41|DO-201AD|SMA`; `tr` = Datenblatt-Kennwerte
  (BJT: hfe, vbe, vsat, ic, vce · FET: vth, rds bei vgs, id, vds · Diode: vf bei if, ifmax, vr), daraus erzeugt `sim.js` Regler und Simulation;
  optional `tr.sp` = an das Herstellermodell angepasste Großsignalgrößen nur für die Simulation (`tools/spice_check/fit.py`, BJT Ebers-Moll mit Hochstrom-Knick und Early-Effekt, Diode mit Bahnwiderstand). Neue Halbleiter möglichst mit `tools/spice_check/check.py` gegen BetterSPICE prüfen.
  Zeichner: `trSym`/`diodeSym`, `drawDiode` (Dioden im Transistor-Stil: Gehäuse links, Schaltzeichen rechts), `drawTO3`, SOIC-8-MOSFET über `mosSO8`.
- Boards: vereinfachte Platinengrafik, jede Funktion eines Pinnamens (durch Leerzeichen getrennt, z. B. "D13 SCK") als farbiges Kästchen
  (`TAGS`/`tagRow` in `render.js`, Farben `--tg-*`; Legende als HTML-Raster `.lgd` mit drei Spalten unter dem Bild über `svg._legend`); dieselben Kästchen in der Pinbelegungstabelle von Boards und Mikrocontrollern.
  Mikrocontroller im DIP-Gehäuse: Schaltbild ohne Funktionsfarben (Farbe zeigt sonst den Pegel), Funktionskästchen nur in der Pinbelegung.
- `g`: verdrahtete Gatter `[typ, [eingangspins], ausgangspin, {st, oc, tri, en, low}]` – nur wenn jedes Gatter
  seine Eingänge auf einer Gehäuseseite hat, sonst automatisch als Block gezeichnet.
- `e`: Funktionsblöcke `[titel "de§en", [eingänge], [ausgänge], [textzeilen]]`. Anschlussnamen = Pinnamen,
  dann wird automatisch zum Pin verdrahtet (auch „RXD“ in „P3.0 RXD“, Bereiche „D0–D7“, Gruppen „P0“ → Bus).
  Präfix `>` = Takt, `!` = Negation. Nicht passende Namen sind interne Signale (nur beschriftet).
- `t/d/u`: Titel, Beschreibung, Einsatz als `[de, en]`. Fakten nur, wenn sicher belegt.
- `v`: Prüfvermerk `{n: "Hersteller Typ (Dokumentnummer)", q: "URL", d: "JJJJ-MM-TT"}` – **nur setzen, wenn alle
  Pins (Nummer, Name, Funktion) und die Gatter-/Blockzuordnung mit dem Datenblatt übereinstimmen.** Der Vermerk wird auf der Seite nicht angezeigt
  (kein Prüfhinweis, kein Datenblatt-Link) und nicht gezählt.
- `k`: Vorabgleich mit dem Buch ECA „CMOS 7400 ICs Data & Comparison Tables“ (1992) `{s: PDF-Seite, d: "JJJJ-MM-TT"}`.
  Das Buch liegt als `TP - CMOS 7400 ICs - 1992.pdf` im Repo (Scan mit OCR; Seiten immer als Bild rendern, das Anschlussbild
  steht oft auf der rechten Hälfte oder der Vorseite). Sekundärquelle mit Fehlern: ersetzt `v` nicht, Korrekturen nur nach
  Gegenprüfung mit einem Herstellerdatenblatt. Neue 74er-Chips zusätzlich mit dem Buch abgleichen und `k` setzen.
- `f` (optional): Pinfunktion aus dem Datenblatt `{Pinnummer: "de§en"}` – hat Vorrang vor dem automatischen Text aus `src/pins.js`.
- Am Ende von `data.js`: `FAM` (Baureihen-Tabelle je Bauteil, einklappbar, Werte nur nach Datenblatt), `PAIR` (Komplementärtyp NPN↔PNP bzw. N↔P-Kanal,
  0 = laut Datenblatt, 1 = gängige Paarung), `SEE` („Siehe auch“, nur Typen im Atlas). Transistor- und MOSFET-Kapitel haben eine sortierbare Vergleichstabelle aus `tr`; jedes Bauteil hat oben rechts ein Druckersymbol („Steckbrief drucken“).
- `b`: Innenschaltung mit dem Logik-/Blockschaltbild des Herstellerdatenblatts abgeglichen `{d: "JJJJ-MM-TT", s: "draw"|"block"}` –
  `draw` = eigene Zeichnung `DRAW[id]` nach Datenblatt, `block` = Blockdarstellung (`g`/`e`) trifft die Funktion und bleibt.
  Wird auf der Seite nicht angezeigt.
- Innere Leitungen einer `DRAW`-Zeichnung tragen `data-n` mit „@“ (z. B. `"@t"`); gibt `SIM[id].f` gleichnamige Schlüssel zurück,
  werden sie in der Simulation mit eingefärbt. Leitungen an Pins tragen die Pinnummer.
- Stromfluss als wandernde Punkte: Zeichner legen Trägerlinien mit `fcar(g, pts, key)` (`render.js`) entlang der Leitungen, positive Werte laufen in Punktreihenfolge;
  Werte kommen aus Eingängen/Ausgängen der Simulation oder aus `SIM[id].flow(werte)` (abgeleitete Ströme in mA), Animation über `FLOW` (`sim.js`), Farbe `--flow`. Nur für Bauteile mit berechnetem Strom, nicht für Logikchips.
- Digitale Chips bekommen nach Möglichkeit einen Eintrag in `SIM` (low-aktive Eingänge starten auf 1).
  Takteingänge mit Präfix `>` im Block (oder Namen wie CLK, CP, CKA) treibt der globale Takt in der Kopfleiste mit.

## Gestaltung (verbindlich, wie ESP32 Mini CPU / Oscilloscope Clock, Vorlage Siemens iX)
- Farben nur über CSS-Variablen (`--bg --card --card2 --fg --mute --line --hov --acc --accfg --hi --warn --warnbg --rad`, dazu `--pf-*`/`--tg-*` für Pinfunktionen, `--pcb --gold --icb --usbc` für Boards und `--rc0…--rc12`, `--rbody` für den Farbcode; `--warn`/`--warnbg` für den orangen Hinweis „Keine Simulation“ und LED-Warnungen, `--err`/`--errbg` für den roten Warnkasten, `--ok`/`--okbg` grün und `--cau`/`--caubg` gelb für LED-Hinweise),
  Akzent grau (#5f6368 / #a1a1aa), Darstellung standardmäßig automatisch (folgt dem System), Schrift Raleway (Google Fonts) 300/400/600/700.
- Kapitelnummern werden nirgends angezeigt (weder im Menü noch in den Überschriften); `n` in `SERIES` dient nur der Sortierung und den Sprungmarken (`#kap7`).
- Rechner (Widerstände, Kondensatoren, Spulen, LEDs) stehen als eigener Eintrag `article.chip.calc` (Titel in `XS`, `app.js`) im Unterkapitel; jedes Bauteil/jeder Rechner ist einzeln einklappbar (Pfeil im Kopf), der Doppelpfeil im Unterkapitel klappt alle; Druckersymbol nur bei aufgeklapptem Eintrag. Einleitung je Unterkapitel: `SUBI` in `data.js` bzw. die ersten Absätze eines Rechners.
- Schaltbilder werden erst beim Aufklappen gezeichnet (`renderFig` in `app.js`; Prüfskript und Druck rufen es selbst auf). Direktlinks `#c-<id>` klappen das Ziel auf. Vergleichstabellen: `cmpHTML` (bjt, fet) und `cmp2HTML` (diode, vreg, vref, opamp).
- Alle Abschnitte sind beim Laden aufgeklappt; im Menü sind alle Unterkapitel zugeklappt außer dem Kapitel der aktuellen Stelle (`spy`/`navFold`), der Pfeil `.navc` klappt von Hand; je Chip sind Pinbelegung und Simulationsbereich zugeklappt.
- Jeder Text doppelt (`data-l="de"` / `data-l="en"`), auch in SVGs (`"de§en"`-Titel).
- Schaltbilder sauber: **niemals Leitungen übereinander** (weder waagrecht noch senkrecht, auch nicht mit kleinem
  Versatz; kein Blockanschluss auf der Höhe eines fremden Pins), **keine Mini-Knicke** in Leitungen (Anschluss liegt auf Pinhöhe oder der Knick ist deutlich,
  ≥ 8 px) und **keine überlappenden Texte/Zeichen** in Bausteinen (Anschlussnamen, Titel, Funktionszeichen,
  Schmitt-Trigger-/Open-Collector-Zeichen). Gilt auch für jeden neuen Chip; Abhilfe im Zeichner (`render.js`),
  nicht durch Sonderfälle in den Daten.
- Leitungsführung zwischen Pins und Bausteinen: jeder Knick so nah wie möglich am Baustein (innerste Spur in festem
  Abstand vor dem Baustein); nach außen gestaffelt nur, wo sich Leitungen sonst überlagern oder kreuzen würden,
  Spuren in gleichem Abstand (`route()` in `render.js`). Ein Pin, der mehrere Bausteine versorgt, bekommt eine
  gemeinsame senkrechte Leitung mit Abzweigpunkten. Gilt auch für neue Chips – beim Screenshot darauf achten.
- Symbole: Deutsch DIN EN 60617 (Rechteck), Englisch ANSI/IEEE Std 91 (Kennform) – beides in `gateBox()`.
  Ausnahme eigene Innenschaltungen (`DRAW`, z. B. 555): wie das Blockschaltbild im Hersteller-Datenblatt (TI
  „Simplified Schematic“), Komparatoren als gleich große Operationsverstärker-Dreiecke mit + und −, Treiber als Dreieck; keine Leitung durch Pinbeschriftungen; Widerstände DE Rechteck, EN Zickzack.

## Arbeitsweise
- Commit-Messages auf Deutsch. **Keine Links zu Claude-Sitzungen in Commits, Dateien oder PR-Texten.**
- Vor dem Push prüfen: `node` Syntax-Check des Skripts in `index.html` und Seite im Headless-Chrome
  (`python3 -m http.server`, Playwright mit `/usr/bin/google-chrome`) ohne Konsolenfehler; neue/geänderte
  Schaltbilder per Screenshot ansehen. `python3 tools/schaltbild_check.py` muss „0 Knicke, 0 Überlappungen“
  in beiden Sprachen melden.
- Nach dem Push den Pages-Lauf prüfen: `https://api.github.com/repos/H0LZH0LZ/logic-atlas-plus/actions/runs?per_page=1`.
- Sobald der Pages-Lauf erfolgreich ist (Änderung auf https://h0lzh0lz.github.io/logic-atlas-plus/ sichtbar): **Benachrichtigung
  an den Nutzer schicken** (PushNotification), kurz was jetzt live ist. Schlägt der Lauf fehl, ebenfalls melden.

## Nächtliche Aufgabe: fünf Datenblätter pro Nacht
1. Fünf Chips ohne `v` wählen: zuerst die ohne `v` und ohne `k` (Reihenfolge der Datei), erst wenn es keine mehr gibt, die mit `k`. Jeden einzeln abarbeiten (Schritte 2–4, 7). Ein vorhandenes `k` bleibt stehen.
2. Datenblatt des Herstellers suchen (TI, Nexperia, onsemi, Microchip, ST, Analog Devices, Renesas, WDC, Zilog …).
   Gut lesbar: TI-HTML-Datenblätter (`ti.com/document-viewer/...`, Tabelle „Pin Functions“) und PDFs mit Textebene.
   PDFs lassen sich meist direkt laden (`curl -sSL https://www.ti.com/lit/gpn/<typ>`), Text mit `pdftotext -layout`.
   **Immer zusätzlich die Seite mit dem Anschlussbild (und dem Logikbild/Blockschaltbild) als Bild rendern und
   ansehen** (`pdftoppm -f N -l N -r 110 -png`, dann mit dem Read-Werkzeug öffnen) – auch wenn es eine Texttabelle
   gibt. Die Textextraktion von Pinbildern ist oft durcheinander und darf allein nicht als Beleg dienen.
   Ist das Datenblatt weder als Text noch als Bild sicher lesbar (z. B. schlechter Scan): anderes Datenblatt
   derselben Funktion (z. B. 74HC statt 74LS) nehmen, sofern es ausdrücklich pinkompatibel ist.
3. Alle Pins vergleichen: Nummer, Name, Funktion (auch die Spalte „Funktion“ der Pinbelegung, Fehler über `f` oder
   `PF_CHIP` korrigieren), aktiv-low; bei Gattern die Zuordnung Eingänge → Ausgang (aus dem Logikbild);
   bei Blöcken die Anschlüsse. Beschreibung kurz auf Fakten prüfen. Fehler korrigieren (auch Simulation).
4. `v` setzen – nur wenn Texttabelle bzw. Text **und** das angesehene Anschlussbild übereinstimmen; gibt es weder
   lesbare Tabelle noch brauchbares Bild, kein `v`. Eintrag in `PRUEFPROTOKOLL.md` (Datum, Chip, Quelle, Ergebnis,
   Änderungen) mit der Belegart: „Pin-Functions-Tabelle (Text) + Pinbild angesehen“ oder „nur Pinbild angesehen“.
5. Lässt sich ein Chip nicht abschließend prüfen: im Protokoll vermerken und den nächsten nehmen.
6. **Haben alle Chips ein `v`:** bis zu fünf neue, gängige Chips ergänzen (Ideen unten) – vollständig: Pinbelegung,
   `g` oder `e`, `t/d/u` zweisprachig, `SIM` wenn digital, Pinfunktionen (`f`/`PF_CHIP`, falls der automatische
   Text nicht passt), und gleich gegen das Datenblatt geprüft (`v`). Schaltbild per Screenshot ansehen und
   `tools/schaltbild_check.py` ohne Befund.
7. **Innenschaltung nach Datenblatt (ein Chip pro Nacht, zusätzlich):** den ersten Chip ohne `b` (Reihenfolge der Datei)
   mit dem Logik- bzw. Blockschaltbild seines Datenblatts vergleichen (Seite als Bild rendern, bei dichten Bildern
   Ausschnitte mit 600–800 dpi). Eigene Zeichnung `DRAW[id]` nur, wo die Blockdarstellung die Funktion nicht trifft:
   Monoflops, Timer, Chips mit kleiner, aussagekräftiger Gatterlogik (Gatter, Verbindungen, Negationen, Schmitt-Trigger,
   Widerstände wie im Datenblatt; Anordnung darf der Pinlage folgen). **Keine** Zeichnung für Decoder/Zähler/ALUs mit großer
   Gattermatrix (z. B. 7447), Prozessoren, Speicher und Chips ohne Logikbild – dort `b` mit `s:"block"`, wenn der Block stimmt.
   Bei einer Zeichnung: Simulation wenn möglich auf dieselbe Logik stützen und gegen die Funktionstabelle testen;
   Screenshot DE und EN ansehen; `tools/schaltbild_check.py` ohne Befund (Kreuzungen ohne Punkt sind erlaubt,
   Übereinanderliegen nicht). Protokolleintrag mit Quelle und Ergebnis.
8. Bauen, testen, committen, pushen, Pages-Lauf prüfen.

Ideen für neue Chips – noch fehlende Typen, die TI im Dezember 2026 noch führt (Status „Production“ bzw. „nicht für neue Designs“,
geprüft über ti.com/product/<Typ>); Vorrang haben gängige Typen:
- 4000er: 4009, 4031, 4034, 4041, 4045, 4048, 4054, 4055, 4085, 4086, 4089, 4502, 4508, 4522, 4527, 4572, 40102, 40117, 40147;
  außerdem 4008 (nur Nexperia).
- 74er: 7419, 7431, 7433, 7445, 7497, 74124, 74128, 74260, 74292, 74294, 74297, 74354, 74518, 74569, 74577, 74598, 74620,
  74621, 74624, 74628, 74629, 74638, 74639, 74642, 74648, 74652, 74653, 74657, 74666, 74667, 74674, 74697.
- Weitere (Stand 2026-12-08, Liste vor dem Einbau gegen `CHIPS` prüfen): 8085, 6551, AY-3-8910, SID 6581; Abschnitt 7: BC337/BC327,
  TIP31/TIP32, TIP122, BS170, IRF540N, IRFZ44N, 1N5817, 1N5822; Anzeigen und Module (HD44780, SSD1306, nRF24L01).

Hilfsmittel für einen Vorabgleich: KiCad-Symbolbibliothek (Spiegel `github.com/KiCad/kicad-symbols`, Format
KiCad 5 `.lib`, z. B. `74xx.lib`, `4xxx.lib`) – sparse klonen. Sie ersetzt das Datenblatt nicht.

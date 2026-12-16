# Abgleich der Simulation mit BetterSPICE

`check.py` vergleicht die analoge Simulation der Seite (`SIM[id].f` aus `src/sim.js`: Bipolartransistoren, MOSFETs, Dioden)
mit [BetterSPICE](https://github.com/arwidcool/BetterSPICE), das die SPICE-Modelle der Hersteller über ngspice rechnet.
Je Bauteil drei Arbeitspunkte in derselben Schaltung wie in der Simulation (Quelle über RB bzw. Gate direkt, Last RL bzw. Vorwiderstand RS):
Transistoren „Standard“ (U = 5 V, RB = 10 kΩ, RL = 1 kΩ), „aktiv“ (≈ 10 % von IC max), „Sättigung“ (≈ 30 % von IC max, IB dreifach);
MOSFETs bei UGS laut Datenblatt, 4,5 V und Vth + 1 V; Dioden bei 1 mA, IF des Datenblatts und 0,8 · IF max.

## Einrichten
1. BetterSPICE bauen: `git clone https://github.com/arwidcool/BetterSPICE && cd BetterSPICE && cargo build -p bs-cli --release`
   (Rust-Version aus `rust-toolchain.toml`, Programm `target/release/bspice`).
2. ngspice-Bibliothek: `apt-get install libngspice0` (BetterSPICE rechnet Herstellermodelle damit).
3. Node mit Playwright (für die Werte der Seite).

## Aufruf
```
BSPICE=/pfad/zu/bspice python3 tools/spice_check/check.py [IDs …]
```
Ohne IDs werden alle Bauteile der Tabelle `P` geprüft. Modelle lädt das Skript von onsemi nach `~/.cache/spice_models`
(nicht ins Repo – Herstellerlizenzen); `2N2222`/`2N2907` nutzen die allgemeinen Modelle aus BetterSPICE.
Neue Bauteile: Eintrag in `P` (Modelldatei und Instanzzeile mit Knoten `{c} {b} {e}`, `{d} {g} {s}` bzw. `{a} {k}`).

Die SPICE-Modelle sind typische Exemplare; Abweichungen von wenigen Prozent sind normal, `tr` in `data.js` bleibt an das Datenblatt gebunden.

## Modellgrößen anpassen (`fit.py`, `apply.py`)
`fit.py` rechnet mit ngspice Kennlinienfelder der Herstellermodelle (Transistoren: IC(UCE) für sieben Basisströme bis 1,2 · IC max;
MOSFET: ID(UDS) für sechs Gate-Spannungen; Dioden: Durchlasskennlinie 1 µA … 1,3 · IF max) und passt die Größen des Simulationsmodells an
(`tr.sp`: BJT `{bf, ik, br, rc, va, vo}`, MOSFET `{vth, k}`, Diode `{is, n, rs}`; Formeln oben in `fit.py` und in `src/sim.js`).
`apply.py fit_result.json` schreibt sie nach `src/data.js`. `fit_result.json` ist der aktuelle Stand.
Bauteile ohne Herstellermodell rechnen mit Standardwerten aus dem Datenblatt (UCE(sat) bei IC max/10 und IB = IC/10).
Bewusst ohne `sp`: 1N5819 (Datenblatt Vishay 0,5 V typ. bei 1 A, onsemi-Modell 0,41 V). 1N4148 nach dem allgemeinen Modell D1N4148
(das onsemi-Modell 1N4148WT ist nur auf Leckstrom, Durchbruch und Kapazität abgestimmt).

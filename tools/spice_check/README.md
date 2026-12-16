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

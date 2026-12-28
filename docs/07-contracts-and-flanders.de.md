# 07 · Verträge, Nebenzeiten und Flandern

*English: [07-contracts-and-flanders.md](07-contracts-and-flanders.md) · Nederlands: [07-contracts-and-flanders.nl.md](07-contracts-and-flanders.nl.md)*

> **Neu in 2.0.0.** Dieses Kapitel beschreibt die Vertragsformen und den flämischen Kapazitätstarif. Die neuen Rechenteile stehen in [08 · Klüger rechnen](08-calculation.de.md).

**Kurz gesagt**
- Du wählst deinen **Lieferanten** und die **Art des Vertrags**: *Dynamisch*, *Variabel* oder *Fest*. Batterijplan trägt die Beträge ein, die es von deinem Lieferanten kennt. Bei *Variabel* und *Fest* wählst du außerdem einen **Tarif**: *Eintarif* oder *Zweitarif*.
- *Dynamisch* funktioniert wie bisher. Bei *Fest* und *Variabel* macht Batterijplan keinen Plan nach Preis: HBC bleibt auf **Self-consumption**, und in der Nebenzeit eines Zweitarifs lädt es aus dem Netz, aber **nur wenn sich das lohnt**. Wo unten *Fest* steht, gilt es auch für *Variabel*.
- Das **Land** kommt aus Home Assistant, oder du wählst es selbst. MwSt. und Energiesteuer trägt Batterijplan pro Land und pro Jahr ein, auch für 2027.
- Ein eigener Schalter **Flandern (Kapazitätstarif)** schaltet die Viertelstundenberechnung für den flämischen Kapazitätstarif ein.

## Vertrag und Preise

Öffne *Einstellungen* und tippe auf die Kachel **Vertrag und Preise**.

<p align="center"><img src="images/contract.de.png" width="60%" alt="Vertrag und Preise"></p>

*Das Bild ist mit erfundenen Daten erstellt.*

1. Wähle deinen **Lieferanten**. Kennt Batterijplan ihn, trägt es die Beträge ein. Bei jedem Betrag steht *von Batterijplan ausgefüllt*.
2. Wähle die **Art des Vertrags** und trage das **Startdatum** ein.
3. Prüfe, ob es stimmt. Du siehst, was du jetzt pro kWh zahlst, was du jetzt zurückbekommst und was sich ab dem 1. Januar 2027 ändert.

Stimmt ein Betrag nicht, öffne **Stimmt etwas nicht?** und tippe auf **Anpassen**. Ein Betrag, den du selbst einträgst, geht immer vor. Mit **Wieder automatisch** übernimmt Batterijplan ihn wieder.

| Einstellung | Was sie tut |
|---|---|
| **Lieferant** | Trägt die Beträge für die Einspeisung ein, bei Zonneplan auch den Einkaufsaufschlag. Steht dein Lieferant nicht in der Liste, tippe den Namen selbst ein und trage die Beträge ein. |
| **Art des Vertrags** | *Dynamisch*: HBC auf Dynamic und Batterijplan macht den Plan. *Fest* oder *Variabel*: kein Plan nach Preis. |
| **Startdatum** | Der erste Tag deines Vertrags. |
| **Ein- oder Zweitarif** (nicht bei *Dynamisch*) | *Eintarif*: ein Preis den ganzen Tag. *Zweitarif*: ein Normaltarif und ein Niedertarif. |
| **Dein Preis, oder Normal- und Niedertarif** | Deine Preise inklusive Steuern und MwSt. Die Felder behalten fünf Dezimalstellen, weil Lieferanten fünf nennen. Im Dashboard siehst du zwei Dezimalstellen. |
| **Einspeisevergütung** | Was du bei einem Festvertrag für eingespeisten Strom bekommst. |
| **Einkaufsaufschlag** (bei *Dynamisch*) | Was dein Lieferant pro kWh auf den Börsenpreis aufschlägt, ohne MwSt. |
| **Was der Preis enthält** | Ob die Preise deiner Preisquelle ohne MwSt., mit MwSt. oder *All-in* sind. |

Du siehst nur die Zeilen, die zu deinem Vertrag passen. **Alles zeigen** zeigt auch die anderen Zeilen, bis du das Fenster schließt.

### Lieferanten

| Land | In der Liste |
|---|---|
| **Niederlande** | Zonneplan, Frank Energie (mit und ohne Slim Terugleveren), NextEnergy, Budget Thuis (ab 2027), Innova, ANWB, Coolblue, Budget Energie, Vattenfall, Tibber, Vandebron, Eneco, Essent, Pure Energie, Greenchoice, Energiek, Mega und Powerpeers |
| **Belgien** | Engie, Luminus, EnergyVision, und *Monatsindex* für andere Lieferanten. Den Monatspreis trägst du selbst ein. |
| **Deutschland** | Dynamisch mit EEG-Vergütung |

> **Vergleiche die Beträge mit deinem eigenen Vertrag.** Sie sind vom 22.12.2026, und Lieferanten ändern sie oft. Nicht jeder Lieferant veröffentlicht seine Beträge; das steht dann dabei. Batterijplan rechnet mit den Beträgen, nicht mit dem Namen.

### MwSt. und Energiesteuer

Batterijplan kennt diese Beträge und wechselt am 1. Januar von selbst ins neue Jahr. Auch in einem Plan, der über den Jahreswechsel läuft.

| Land | MwSt. | Energiesteuer 2026 | Energiesteuer 2027 |
|---|---|---|---|
| **Niederlande** | 21 % | 0,09161 € | 0,08802 € |
| **Belgien** | 6 % | 0,0422 € | 0,0392 € |
| **Deutschland** | 19 % | 0,04996 € | 0,03721 € |
| **Österreich** | 20 % | 0,001 € | 0,015 € |

Die Energiesteuer gilt pro kWh, ohne MwSt. In Deutschland ist es die Stromsteuer mit drei Umlagen dazu. Für Frankreich (20 %), Spanien (21 %) und Finnland (25,5 %) kennt Batterijplan nur die MwSt.; die Energiesteuer trägst du dort selbst ein.

Steckt die Steuer schon in deinem Einkaufsaufschlag, stelle die Energiesteuer auf 0. Sonst zählt sie doppelt.

### Einspeisung

Unter **Wonach deine Einspeisung bezahlt wird** wählst du, was zu deinem Vertrag gehört:

- **Automatisch**: in Deutschland die feste Vergütung, in anderen Ländern (und mit *Flandern* an) der Marktpreis plus Zuschlag;
- **Marktpreis**: der reine Börsenpreis;
- **Marktpreis plus Zuschlag**: der Börsenpreis mit einem Betrag dazu oder ab, in Cent pro kWh. Ein Minus bedeutet Kosten;
- **Fester Betrag**: immer derselbe Betrag pro kWh;
- **Monatsindex**: ein Monatspreis, den du selbst einträgst, wie in Belgien;
- **Bezugspreis ohne Energiesteuer**: so, wie Zonneplan rechnet.

Außerdem kann Batterijplan mit einem Bonus auf die Einspeisung rechnen (feste Stunden, oder von Sonnenaufgang bis Sonnenuntergang), mit einer Grenze in kWh pro Jahr, einem anderen Betrag ab einer Anzahl kWh, einem niedrigsten Preis, einem Netzentgelt, das sich je Stunde ändert, und einem Teil des Börsenpreises. In Deutschland stellst du auch ein, ob du bei einem negativen Börsenpreis nichts bekommst. Hast du einen Sensor, der die Einspeisepreise im Voraus nennt, pro Stunde oder Viertelstunde, kannst du ihn bei **Eigener Preissensor für Einspeisung** wählen.

### Einspeisung bei All-in-Preisen

Liefert deine Preisquelle *All-in*-Preise, sind MwSt., Einkaufsaufschlag und Energiesteuer schon darin. Die bekommst du beim Einspeisen nicht zurück. Batterijplan zieht sie darum zuerst ab und rechnet die Einspeisung ab dem Börsenpreis, der übrig bleibt. Bis einschließlich 2.0.0 zählte der ganze All-in-Preis, und das war zu hoch.

Ein Beispiel, tagsüber, mit einem All-in-Preis von 0,25 € pro kWh, einem Einkaufsaufschlag von 1,82 Cent, einem Zuschlag von 2 Cent und einem Bonus von 10 %:

| | Einspeisepreis |
|---|---|
| Wie es war | 0,297 € |
| Jetzt, ohne eingetragene Energiesteuer | 0,229 € |
| Jetzt, mit eingetragener Energiesteuer | 0,129 € |

Trage bei All-in-Preisen also auch die **Energiesteuer** und den **Einkaufsaufschlag** ein, oder wähle deinen Lieferanten. Batterijplan zählt sie nicht doppelt. Was du zahlst, ändert sich dadurch nicht.

### Ab dem 1. Januar 2027

- **Das Saldieren endet in den Niederlanden.** Bis einschließlich 31.12.2026 rechnet Batterijplan bei Zonneplan die Energiesteuer zurück, bis zu deinem eigenen Verbrauch. Danach nicht mehr.
- **Zonneplan** zahlt dann den reinen Börsenpreis ohne MwSt. Zwischen Sonnenaufgang und Sonnenuntergang, bis 7.500 kWh pro Jahr, kommt der Einkaufsaufschlag ohne MwSt. (1,65 Cent) dazu, und 10 Prozent auf die Summe, wenn sie positiv ist. Von 2027 bis einschließlich 2029 bekommst du mindestens die Hälfte von Börsenpreis plus Einkaufsaufschlag, außer bei einem negativen Börsenpreis.
- **Diese Lieferanten bekommen andere Beträge:** Frank Energie (mit Slim Terugleveren), Innova, Tibber, Vandebron, Eneco, Pure Energie, Energiek, Mega und Powerpeers. Bei NextEnergy entfällt der Bonus, wenn du eine Heimbatterie hast. Bei Budget Thuis zählt der Bonus nicht für Strom aus der Batterie.
- Das geht von selbst, wenn du deinen Lieferanten in Batterijplan gewählt hast. Ein Betrag, den du selbst eingetragen hast, bleibt stehen.

### Hattest du Batterijplan schon?

An deinen Beträgen ändert sich nichts. Der Betrag für Energiesteuer und Einkauf zusammen heißt jetzt **Einkaufsaufschlag**, und die Energiesteuer steht auf 0, damit nichts doppelt zählt. Nur bei *All-in*-Preisen wird die Einspeisung anders gerechnet, wie oben beschrieben.

Batterijplan fragt einmal, wonach deine Einspeisung bezahlt wird. Wählst du einen Lieferanten, siehst du zuerst, was sich ändert, und bestätigst es. Der alte Betrag wird dann in Steuer und Einkaufsaufschlag aufgeteilt.

Batterijplan ändert HBC nur, wenn **Live** an ist. Es merkt sich deine eigene HBC-Strategie und gibt sie zurück, wenn Live ausgeht oder du zu *Dynamisch* zurückgehst.

## Was HBC bei einem Festvertrag tut

- **Außerhalb der Nebenzeit: Self-consumption (NOM, „null am Zähler“).** Die Batterie deckt den Hausverbrauch und lädt mit Solarüberschuss, innerhalb der Lade- und Entladeleistung deiner Batterien.
- **In der Nebenzeit eines Zweitarifs: Charge**, aus dem Netz bis zum Ladeziel von HBC, **nur wenn es sich lohnt** (siehe unten). Sonst bleibt HBC die ganze Zeit auf Self-consumption.

### Nebenzeiten, Wochenende und Feiertage

- **Niedertarifzeiten von und bis.** Standard: **23:00–07:00** in den Niederlanden, **22:00–07:00** in Belgien und anderen Ländern. Manche Netzbetreiber beginnen früher (Enexis: 21:00): stelle die Uhrzeit selbst ein.
- In *Vertrag und Preise* gibt es außerdem zwei Schalter: **Wochenende als Nebenzeit** und **Feiertage als Nebenzeit**. In den Niederlanden sind beide standardmäßig ein. In Belgien ist das Wochenende ein und die Feiertage sind aus. In anderen Ländern sind beide aus. Wenn du Batterijplan schon genutzt hast, ändert sich für dich nichts. Prüfe in deinem Vertrag, was gilt.
  - Niederlande: 1. Januar, Ostermontag, Königstag (27. April, 26. April wenn der 27. ein Sonntag ist), Christi Himmelfahrt, Pfingstmontag, 25. und 26. Dezember.
  - Belgien: 1. Januar, Ostermontag, 1. Mai, Christi Himmelfahrt, Pfingstmontag, 21. Juli, 15. August, 1. November, 11. November, 25. Dezember.
  - Andere Länder: Dort kennt Batterijplan keine Feiertage.

### Lohnt sich das Laden aus dem Netz?

Laden aus dem Netz in der Nebenzeit lohnt sich nur, wenn der Preisunterschied groß genug ist, um die Verluste in der Batterie zu decken. Batterijplan verwendet dafür eine Schwelle, **dieselbe, die HBC selbst verwendet**: die HBC-Einstellung *Dynamic threshold delta* (in ct). Es gibt keinen eigenen festen Wert.

- **Unterschied (Normaltarif − Nebenzeittarif) mindestens die Schwelle:** HBC geht in der Nebenzeit auf Charge.
- **Unterschied unter der Schwelle:** HBC bleibt auf Self-consumption. Der Bericht sagt: *Laden aus dem Netz lohnt sich nicht: Unterschied 2,7 ct, Schwelle 6,0 ct*, und die Regel *Nachtladen* zeigt *aus (lohnt nicht)*.
- **Ausnahme, Flandern an:** Laden in der Nebenzeit darf dann die Reserve für Spitzen füllen, unabhängig vom Preisunterschied, aber nur solange unter der Zielgrenze Platz ist.

## Welchen Vertrag wähle ich?

- **Du hast einen dynamischen Vertrag** (Preis pro Stunde oder Viertelstunde): wähle *Dynamisch*. HBC steht auf Dynamic und Batterijplan macht den Plan. Willst du auch außerhalb der günstigen Stunden von HBC laden, schalte die Regel *In jeder günstigen Viertelstunde laden* ein (siehe [08 · Klüger rechnen](08-calculation.de.md)).
- **Du hast einen Festvertrag mit einem Preis**: wähle *Fest* und *Eintarif*. HBC bleibt auf Self-consumption. Laden aus dem Netz bringt dann nichts, also passiert es nicht.
- **Du hast einen Festvertrag mit Tag- und Nachtpreis** (HT/NT): wähle *Fest* und *Zweitarif* und trage beide Preise ein. In den Nebenzeiten lädt HBC nur, wenn der Unterschied mindestens die HBC-Schwelle ist.
- **Du wohnst in Flandern**: wähle deinen Vertrag wie oben und schalte zusätzlich *Flandern* für den Kapazitätstarif ein. Das funktioniert mit jedem Vertrag.
- **Unsicher?** Schau auf deine Energierechnung: steht dort ein Preis pro Stunde oder Viertelstunde, ist er dynamisch. Sonst ist er fest.

### Was stellst du in HBC ein?

Laut der HBC-Dokumentation (*docs/03-strategies.md*):
- **Dynamisch**: stelle HBC auf die Strategie **Dynamic**. Dafür braucht HBC die Integration *Cheapest Energy Hours* und eine Preisquelle. Wähle in Batterijplan den Vertrag **Dynamisch**. Mit Live an setzt Batterijplan jede Viertelstunde die Dynamic-Modi von HBC.
- **Fest, Eintarif**: stelle HBC auf **Self-consumption**. HBC hält den Netzzähler dann bei etwa 0 W: die Batterie lädt mit Solarüberschuss und versorgt das Haus. Wähle in Batterijplan den Vertrag **Fest** mit **Eintarif**.
- **Fest, Zweitarif**: stelle HBC ebenfalls auf **Self-consumption**. Wähle in Batterijplan den Vertrag **Fest** mit **Zweitarif**. Mit Live an stellt Batterijplan HBC in der Nebenzeit selbst vorübergehend auf *Charge*, wenn sich das Nachtladen lohnt, und danach zurück. Dafür musst du in HBC kein *Timed* einstellen.

## Land

Batterijplan liest das Land aus Home Assistant (*Einstellungen → System → Allgemein*). Stimmt das nicht für deinen Vertrag, wähle selbst ein Land in *Vertrag und Preise*, unter **Macht Batterijplan selbst**: Niederlande, Belgien, Deutschland, Österreich, Frankreich, Spanien oder Finnland. Deine Wahl gilt für MwSt., Energiesteuer, die Liste der Lieferanten, die Nebenzeiten und die Feiertage.

Das Land bestimmt auch die Wörter: Normaltarif / Niedertarif in den Niederlanden, Tagpreis / Nachtpreis in Belgien, HT / NT in Deutschland.

> **Deutschland:** Das Land muss **DE** sein, damit die deutschen Regeln (feste Einspeisevergütung) gelten.

## Flandern (Kapazitätstarif)

Der Schalter **Flandern (Kapazitätstarif)** (Standard aus, unabhängig vom Land in Home Assistant) schaltet ein:

- die **Viertelstundenberechnung** aus deinem Netzleistungssensor (der Mittelwert pro Viertelstunde, wie der Zähler);
- die **Monatsspitze**: der höchste Viertelstundenmittelwert deines Netto-Bezugs in diesem Monat;
- die **Zielgrenze**: die höchste aus deiner Monatsspitze bisher, **2,5 kW** und deiner eigenen Grenze;
- die **Importgrenze von HBC** (nur bei Live an): innerhalb einer Viertelstunde setzt Batterijplan die erlaubte Importleistung so, dass die Viertelstunde unter der Zielgrenze bleibt (`(Budget − schon bezogen) / Reststunden`, mindestens 0,5 kW). Es schreibt nur, wenn sich der Wert um mehr als 100 W ändert und höchstens einmal pro Minute, und bei jedem Viertelstundenwechsel geht es zurück auf die Zielgrenze. Deine eigenen HBC-Werte (Grenze an/aus und Wert) werden gemerkt und zurückgegeben, wenn Live oder Flandern ausgeht.
- alles in **kW** mit einer Dezimalstelle.

Einstellungen in der Kachel **Anschluss (Flandern)**: der Schalter, der Kapazitätstarif in €/kW/Jahr (Standard 55) und eine optionale **eigene Grenze** in kW (0 = keine).

### Die Karten *Spitze diesen Monat* und *Laufende Viertelstunde*

Sie liegen im Fenster **Spitze** und sind nur sichtbar, wenn Flandern an ist.

- **Spitze diesen Monat:** pro Tag die höchste Viertelstundenspitze (gefüllte Linie) mit der Zielgrenze (gepunktet) und eine graue Linie für die Spitze, die du **ohne Batterie** gehabt hättest. Darunter die Monatsspitzen der letzten 12 Monate, neu nach alt, mit Trendpfeil, der Spitze **mit** und **ohne** Batterie und der Ersparnis dieses Monats (Unterschied in kW × Tarif ÷ 12). Beide Spitzen zählen mindestens 2,5 kW, wie Fluvius rechnet. Darunter: der Durchschnitt der letzten 12 Monatsspitzen mit und ohne Batterie und die Ersparnis pro Jahr.
- **Laufende Viertelstunde:** der Mittelwert bisher, was noch erlaubt ist und die HBC-Grenze, die jetzt gesetzt ist.

*Ohne Batterie* ist dein Netzbezug plus die Batterieleistung (Entladen +, Laden −), mit derselben Viertelstundenberechnung.

## Der Hauptbildschirm bei einem Festvertrag

- **Bericht (Briefing):** Vertrag und Tarif, der Preis jetzt, wann das Laden aus dem Netz beginnt oder endet (oder dass es sich nicht lohnt), die Wochenendregel, die Einspeisevergütung und, mit Flandern an, die Monatsspitze. Die Regeln des Plans sind grau (*Nur bei dynamischem Vertrag*). Der Block *Regeln* zeigt bei einem Zweitarif *Nachtladen* und *Wochenende als Nebenzeit*, *Feiertage als Nebenzeit* und *Flandern*, wenn es an ist: nur Name und an/aus.
- **Statuskarte:** die HBC-Strategie als *Self-consumption (Normaltarif)* oder *Charge (Nebenzeittarif)* und der Preis jetzt mit zwei Dezimalstellen.
- **Diagramm:** die **gemessene Ladung** der letzten Stunden, die **erwartete Ladung** (gestrichelt) für die nächsten 30 Stunden, die Sonnenprognose und die Nebenzeiten als Hintergrundband. Unter dem Diagramm ein farbiger Balken pro Viertelstunde: **blau** Laden aus dem Netz (Nebenzeit), **grün** Entladen fürs Haus (NOM), **gelb** Laden mit Sonne, **grau** nichts (Batterie leer oder voll). Die erwartete Ladung ist eine Simulation pro Viertelstunde: außerhalb der Nebenzeit Self-consumption mit deinem gelernten Hausverbrauch und der Sonnenprognose, in der Nebenzeit Charge bis zum Ladeziel von HBC, wenn es sich lohnt. Verluste sind nicht modelliert.
- **Zeitleiste** unter *Was die Batterie tut*, zum Beispiel *Jetzt: deckt deinen Hausverbrauch (NOM) · voraussichtlich leer gegen 21:30 · 23:00–07:00 Laden aus dem Netz bis 9,0 kWh · morgen tagsüber NOM, Sonne füllt auf*. „Heute“, „morgen“ und ein Wochentag zählen ab jetzt.
- **Fenster Heute und der Bericht:** keine Plantexte. Sie zeigen den Vertrag, die Preise, die Nebenzeiten, ob sich Nachtladen lohnt, das NOM-Verhalten und den Eigenverbrauch über die Batterie (kWh ins Haus, mit Sonne geladen, aus dem Netz geladen). Mit Flandern an hat der Bericht außerdem einen Abschnitt *Kapazitätstarif (Flandern)*.

### Was die Batterie bei einem Festvertrag einbringt

*Ertrag* bewertet jede Viertelstunde zu deinen Preisen: Entladen fürs Haus zählt zum Preis, Laden aus dem Netz kostet den Preis, Laden mit Sonne kostet die Einspeisevergütung, die du dadurch nicht mehr bekommst, und Entladen ins Netz bringt die Einspeisevergütung.

## Update von 1.1.0 (oder einer früheren Pre-Release)

Es geht nichts verloren. Beim ersten Start von 2.0.0-dev1:

- ein gespeichertes Land **BE** schaltet den Schalter **Flandern** ein; das Land selbst kommt jetzt aus Home Assistant;
- die Länder-Einstellung und der Testmodus der früheren Testversionen verschwinden samt ihren Entitäten;
- ein Vertrag *Tag/Nacht* einer früheren Testversion wird *Fest* mit einem *Zweitarif*;
- dein gelernter Verbrauch, der Zähler und alle anderen Einstellungen bleiben, wie sie sind.

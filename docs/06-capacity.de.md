# 06 · Kapazitätsempfehlung

*English: [06-capacity.md](06-capacity.md) · Nederlands: [06-capacity.nl.md](06-capacity.nl.md)*

<p align="center"><img src="images/capacity.de.png" width="80%" alt="Kapazität"></p>

Das Bild ist mit erfundenen Daten erstellt: eine Batterie mit 9,5 kWh, sechs Wochen gemessen.

## Welche Frage die Empfehlung beantwortet

War meine Batterie in letzter Zeit groß genug für die teuren Momente des Tages? Und wenn nicht: welche nutzbare Kapazität hätte besser gepasst, und wie viel mehr hätte das gebracht?

Die Empfehlung fällt kein Urteil. Sie rechnet keinen Batteriepreis und keine Amortisationszeit. Sie zeigt nur, was passiert ist, damit du selbst entscheiden kannst.

## Was jeden Tag gemessen wird

Jede Nacht, wenn ein Kalendertag vollständig ist (00:00 bis 24:00), schreibt Batterijplan einen Eintrag für diesen Tag.

1. **Die teuren Viertelstunden dieses Tages.** Sie werden so bestimmt, wie HBC es selbst tut, mit deinen eigenen HBC-Einstellungen:
   - die Anzahl günstiger und teurer Stunden, die du in HBC eingestellt hast;
   - der **minimale Preisunterschied**, den du in HBC eingestellt hast (zum Beispiel 6 Cent). Darin sind der Verlust beim Laden und Entladen und der Verschleiß bereits enthalten. Batterijplan fügt keine eigene Schwelle hinzu.
2. **Was die Batterie in diesen Viertelstunden hätte liefern müssen („benötigt“).** Pro teurer Viertelstunde ist das der Verbrauch deines Hauses minus die Sonne in diesem Moment (nie unter 0). Über alle teuren Viertelstunden des Tages addiert ergibt das die kWh, die die Batterie an diesem Tag benötigt hat.
3. **Was deine Batterie liefern konnte („verfügbar“).** Das ist die nutzbare Kapazität, die du in den Einstellungen eingetragen hast.
4. **Was der Plan bei anderen Kapazitäten gebracht hätte.** Der Tag wird mit denselben Preisen, demselben Verbrauch und derselben Sonne neu durchgerechnet, für jede nutzbare Kapazität von 3 bis 20 kWh. Pro Kapazität wird gespeichert, wie viel mehr der Plan bringt als HBC allein.
   - Was um 24:00 weniger in der Batterie ist als bei HBC allein, wird vom Ertrag abgezogen. Dieser Teil wird mit dem günstigsten Einkaufspreis des Tages bewertet. So zählt das Leeren der Batterie am Ende des Tages nicht als Gewinn.

## Wie die Empfehlung entsteht

- **Erst nach 7 Tagen** gibt es eine Empfehlung. Bis dahin steht nur da, wie viele Tage schon gemessen wurden.
- **Optimal** ist der **Durchschnitt** von „benötigt“ über die gemessenen Tage, auf ganze kWh aufgerundet. Es zählen höchstens die letzten 28 Tage. Ab 28 Tagen nennen wir die Empfehlung solide; davor ist sie eine erste Schätzung.
- **Tage mit zu wenig:** Tage, an denen benötigt mehr war als verfügbar.
- **Tage mit zu viel:** Tage, an denen mehr als 15 % deiner nutzbaren Kapazität ungenutzt blieb.
- **Zusätzliche Ersparnis:** der Ertrag bei der optimalen Kapazität minus der Ertrag bei deiner jetzigen Kapazität, addiert über die gemessenen Tage.

## Im Diagramm

Oben wählst du **Tage**, **Wochen**, **Monate**, **Quartale** oder **Jahr**. Unter dem Diagramm stehen die Zahlen des neuesten Zeitraums.

- **Orange Linie:** verfügbar, was deine Batterie liefern konnte.
- **Lila:** benötigt, was die teuren Viertelstunden verlangten.
- **Grüne gestrichelte Linie:** ideal benötigt. Bei *Tage* ist das ein gleitender Durchschnitt: Er beginnt mit den ersten Tagen und wächst bis 28 Tage mit.

Steigt das Lila über die orange Linie, wurde mehr benötigt, als deine Batterie geben konnte.

## Wie gut passt deine Batterie?

Unter dem Diagramm stehen die **Summen** der gezeigten Zeiträume:

| Feld | Bedeutung |
|---|---|
| Benötigt pro Tag, Durchschnitt | Was die teuren Viertelstunden pro Tag brauchten. |
| Jetzt verfügbar | Deine nutzbare Kapazität. Darunter steht *Ideal benötigt*, auf ganze kWh aufgerundet. |
| Gebracht | Was Batterijplan mit deiner Batterie gespart hat. Darunter steht *Möglich*: mit der optimalen Kapazität dieses Zeitraums. |
| Genutzt | Gebracht geteilt durch möglich. |

Danach folgen vier Sätze: an wie vielen Tagen es zu wenig war, an wie vielen Tagen viel übrig blieb, der Durchschnitt und der höchste Tag, und was du jetzt hast neben dem, was ideal ist.

Darunter steht pro Zeitraum ein Feld, das neueste zuerst. Es zeigt, was benötigt wurde neben dem, was verfügbar war, ob es **passt** oder **zu klein** ist, und was es gebracht hat *von* dem, was möglich war.

- Es werden nur echte Tagesbeträge addiert. Nichts wird auf einen ganzen Monat oder ein ganzes Jahr hochgerechnet. Bei einem laufenden Zeitraum steht, wie viele Tage er enthält, zum Beispiel 4/7 T.
- Was ideal benötigt wird, wird pro Zeitraum bestimmt. Ein Winter- und ein Sommerquartal können also anders ausfallen, und ein ganzes Jahr kann *passen*, während ein Winterquartal trotzdem etwas verpasst hat.
- Das Zeichen vorne (▲, ▼ oder =) sagt, ob deine Batterie besser, schlechter oder gleich gut passte wie im Zeitraum davor.
- Ein graues Feld hat weniger als die Hälfte der Tage gemessen.

**Beispiel (erfundene Daten).** In Woche 51 wurden im Schnitt 11,0 kWh pro Tag benötigt, und die Batterie hat etwa 10. Das Feld sagt *zu klein*: 7,05 € gebracht von 8,10 € möglich. In Woche 50 waren es 9,0 kWh, und das *passt*.

## Worauf du achten solltest

- **Es gilt für die Jahreszeit, in der du misst.** Im Winter, mit wenig Sonne, hilft eine größere Batterie meist mehr als im Sommer. Schau dir deshalb erst ein ganzes Jahr an, bevor du etwas kaufst.
- **Es ist eine Neuberechnung, keine Messung.** Der Ertrag bei anderen Kapazitäten ist das, was der Plan getan hätte. Das tatsächliche Verhalten von HBC und deiner Batterie kann etwas abweichen.
- **Die Ladeleistung zählt nicht.** Die Empfehlung betrifft nur kWh, nicht wie schnell die Batterie laden oder entladen kann.
- **Deine HBC-Einstellungen sind maßgeblich.** Änderst du in HBC den minimalen Preisunterschied oder die Anzahl günstiger und teurer Stunden, rechnet die Empfehlung ab dem nächsten Tag damit.

## Speichern

- Die Kapazitätsempfehlung ist ein fester Teil von Batterijplan und misst immer. Du musst nichts einschalten. Der Schalter *Experiment Kapazität* ist entfallen; was du schon gemessen hattest, ist noch da.
- Die Tageseinträge bleiben **5 Jahre** gespeichert. Sie sind Teil des Home-Assistant-Backups und bleiben bei einem Update erhalten.
- Tage, die verpasst wurden, werden ergänzt, solange die Verbrauchsdaten dieser Tage noch verfügbar sind.

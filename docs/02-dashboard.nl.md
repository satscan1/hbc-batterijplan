# 02 · Het dashboard

*English: [02-dashboard.md](02-dashboard.md) · Deutsch: [02-dashboard.de.md](02-dashboard.de.md)*

**In het kort**
- Het dashboard zit in de integratie. Het staat in de zijbalk als **Batterijplan**, op `/batterijplan`. De kaarten zijn ingebouwd: geen bron, geen bestand, niets om te plakken.
- De startpagina beantwoordt één vraag: *wat doet Batterijplan nu, en haalt hij meer uit de batterij dan HBC alleen?* Alles past op één scherm.
- Bovenaan staat een rij knoppen. De meters, de opbrengst, het rapport, het advies voor HBC, de instellingen, de sensoren en het capaciteitsadvies zitten achter een knop en openen als venster.
- Elke eigen kaart heeft een **(i)** naast de titel, en op de statuskaart en in de instellingen heeft ook elke regel er een. Klik erop voor het venster *Hoe lees je dit?* Ga met de muis over een cijfer met een stippellijn voor een korte toelichting.
- De kleuren zijn overal gelijk. De legenda van de grafiek legt ze uit.

<p align="center"><img src="images/dashboard-overview-nl.png" width="95%" alt="Batterijplan-dashboard"></p>

De plaatjes op deze pagina zijn gemaakt met verzonnen gegevens. Dat staat er ook bij: *Demo · verzonnen gegevens*. De bedragen zijn voorbeeldcijfers.

1. **Live**: aan = Batterijplan stuurt HBC. Uit = schaduwmodus: het rekent mee, maar stuurt niets.
2. **Knoppen**: Meters, Opbrengst, Rapport, Advies HBC, Instellingen en Sensoren. Elke knop opent een venster. De oranje stip op **Advies HBC** betekent dat *cheapest hrs*, *expensive hrs* of *Solar reserved for house* afwijkt van het advies (minstens 1 uur of 1 kWh).
3. **Statuskaart**: Modus, Verbruik leren, HBC-strategie, komend kwartier en advies huisverbruik. De (i) achter elke regel legt hem uit.
4. **Briefing en plan**: wat er nu in de batterij zit, wat het plan het komende kwartier doet en het kostenverschil met HBC alleen tot het einde van het plan.
5. **Regels**: de zes regels (*Extra laden van het net*, *Ontladen buiten HBC-uren*, *Vasthouden voor later*, *Terugleveren*, *Laden in elk goedkoop kwartier*, *Verkoopreserve automatisch*), elk met een eigen aan/uit-schakelaar.
6. **Waar Batterijplan bijstuurt**: de blokken waarin het plan iets anders doet dan HBC, met een kleur per actie en de prijs.
7. **Kale prijs nu en de stroomkosten tot het einde van het plan**: HBC naast Batterijplan.
8. **Nog te besparen tot einde &lt;dag&gt; (24:00)**: wat Batterijplan nog bespaart ten opzichte van HBC alleen, van nu tot het einde van het plan. Tik erop voor het venster *Vandaag*.
9. **Batterij**: hoeveel kWh er nu in de batterij zit, met de verwachte lading eronder.
10. **Capaciteit**: past je batterij bij je huis?
11. **Discord** (blauw randje, rechts): opent de SatScan Discord in een nieuw tabblad.

## De knoppenrij

| Knop | Wat hij doet |
|---|---|
| **Live** (eigen schakelaar, vooraan) | Groen en aan = Batterijplan stuurt HBC. Uit = schaduwmodus: hij rekent mee, maar stuurt niets. |
| **Meters** | Opent *Live*: wat huis, zon, net en batterij nu doen, met een grafiek van de laatste minuten. |
| **Opbrengst** | Opent *Wat levert het op*: dagen, weken, maanden, kwartalen en jaren. |
| **Rapport** | Opent het rapport van het plan. |
| **Advies HBC** | Opent *Advies voor HBC*. |
| **Instellingen** | Opent de instellingen, met vijf tegels. Zie [Instellingen](#vensters-achter-de-knopjes). |
| **Sensoren** | Opent de sensornamen, de controle *huisverbruik nu* en de uitleg. |
| **Piek** (alleen met *Vlaanderen* aan) | Opent *Lopend kwartier* en *Piek deze maand*. Zie [07 · Contracten, daluren en Vlaanderen](07-contracts-and-flanders.nl.md). |
| **Capaciteit** | Opent het capaciteitsadvies. Zie [06 · Capaciteitsadvies](06-capacity.nl.md). |
| **Discord** (blauw randje, helemaal rechts) | Opent de SatScan Discord in een nieuw tabblad. |

Het venster *Vandaag* heeft geen eigen knop. Je opent het door op **Nog te besparen tot einde &lt;dag&gt; (24:00)** te tikken.

Een **oranje stip** op een knop betekent: hier is iets te doen. Bijvoorbeeld een instelling die niet is ingevuld of een sensor die niets meldt. Geen stip betekent dat alles goed staat.

Een venster sluit je met **‹ Terug** of ✕ bovenin, met een klik ernaast of met Esc. Het venster *Hoe lees je dit?* sluit je op dezelfde manier; je komt dan terug waar je was.

## Statuskaart

Bovenaan het logo, de naam en de versie, met de vraag die Batterijplan beantwoordt. Elke regel heeft rechts een **(i)** met uitleg.

| Regel | Betekenis |
|---|---|
| Modus | **live** — stuurt HBC, of **schaduw** — rekent mee, stuurt niets. |
| Verbruik leren | Tijdens het leren bijvoorbeeld "leren · dag 3 van 7 · voorspelling redelijk". Na 7 dagen: "klaar met leren · voorspelling goed". |
| HBC-strategie | Moet **Dynamic** zijn. Staat er iets anders? Dan stuurt Batterijplan niets. |
| Komend kwartier | Wat het plan doet in het komende kwartier, naast wat HBC alleen zou doen. |

**De voorspelling** zegt hoe goed het geleerde verbruik klopt met het echte verbruik, per blok van 3 uur. Je ziet alleen een oordeel, geen percentage:

| Oordeel | Kleur |
|---|---|
| nog aan het meten | gewone tekst |
| wisselvallig | gewone tekst |
| redelijk | lichtgroen |
| goed | groen |
| zeer goed | donkergroen |
| uitstekend | het donkerste groen |

## De briefing

- Bovenaan drie getallen: **Kale prijs nu**, **Nog te besparen tot einde &lt;dag&gt; (24:00)** en **In de batterij nu**.
- *In de batterij nu* volgt de batterij live (stappen van 0,1 kWh); het plan en de grafiek houden de geplande lading.
- Daaronder **Waar Batterijplan bijstuurt**: de blokken in woorden waarin het plan iets anders doet dan HBC, bijvoorbeeld "di 08:30–10:30 vasthouden voor later". Niets te doen: HBC doet zijn gewone werk.
- Rechts de **Regels**: de zes regels, elk met een eigen aan/uit-schakelaar. Zie [03 · Hoe het werkt](03-how-it-works.nl.md#de-regels).
- Het plan kijkt maximaal 36 uur vooruit. Morgen verschijnt zodra HBC de prijzen van morgen heeft (meestal rond 13:00).

## De grafiek

De grafiek staat over de volle breedte en toont HBC alleen en Batterijplan naast elkaar.

- De grijze lijn is de kale stroomprijs per kwartier, zoals HBC hem geeft.
- De gekleurde vlakken zijn de kwartieren waarin Batterijplan iets doet.
- De **lading** in kWh: wat de batterij zou doen met HBC alleen, en wat hij doet met het plan. De verwachte zon is de beste schatting van Solcast.
- De lijn *Nu* scheidt verleden en toekomst. Links ervan zie je de afgelopen 24 uur: de prijs, de gemeten lading, de gemeten zon, de verwachting van eerder vandaag, en in de Plan-balk wat het plan koos (staat *Live* uit, dan is dat alleen berekend). Paars in die balk is laden met zon. Gaten in de gemeten zon na een herstart worden gevuld uit de geschiedenis van Home Assistant.
- De **datumkiezer** staat rechts in de kopregel. Kies *Nu* of een andere dag en blader met ‹ ›.
- De kop toont de cijfers: de feiten, de besparing en de kWh.
- Ga met de muis over de grafiek (op een telefoon: tik erop). Een verticale lijn volgt je aanwijzer en een klein vak toont voor dat kwartier: de tijd, de kale prijs (ct), de verwachte zon in kW (de gewone schatting en de voorzichtige schatting die het plan gebruikt), de lading van HBC en van Batterijplan (kWh) en wat HBC en Batterijplan doen. Alleen de lijn en het vak bewegen, de kaart wordt niet opnieuw getekend. Op een telefoon verdwijnt het vak als je ergens anders tikt.

**Het verschil met HBC alleen** staat in euro. Meer dan 0 is **+ € 0,35** in groen, precies 0 is **€ 0,00** in grijs, minder dan 0 is **– € 0,02** in oranje. Dezelfde regel geldt voor de bedragen in *Wat levert het op*.

## Vensters achter de knopjes

**Meters**

<p align="center"><img src="images/meters.nl.png" width="80%" alt="Meters"></p>

Wat er op dit moment gebeurt, in het venster *Live*:

- **Huis**, **Zon**, **Net** en **Batterij resterend**: het vermogen nu, en hoelang de batterij met dit vermogen nog doorgaat.
- **Stroomverdeling**: van waar naar waar de stroom loopt.
- **Nul op de Meter, laatste 5 minuten (W)**: de blauwe lijn is het net, de groene de batterij. Loopt de blauwe lijn vlak langs nul, dan gaat het goed. Met **30 min** zie je een langer stuk. De regel eronder telt altijd de laatste 30 minuten.

**Wat levert het op**

<p align="center"><img src="images/earnings.nl.png" width="60%" alt="Wat levert het op"></p>

Vijf tabbladen: **Dagen**, **Weken**, **Maanden**, **Kwartalen** en **Jaar**. Elk tabblad toont de perioden van nieuw naar oud, met een trendpijl en een balk.

| Regel | Betekenis |
|---|---|
| Opgeleverd | Wat Batterijplan bovenop HBC alleen opleverde terwijl het echt stuurde (*Live* aan). |
| Gemiddeld per dag | Hetzelfde, per dag. |
| Beste dag | De dag die het meest opleverde. |
| Dit contractjaar | Hetzelfde, vanaf de ingangsdatum van je contractjaar. |
| Kwartieren ontladen / vastgehouden / teruggeleverd | Hoe vaak Batterijplan elk van de drie dingen deed. |

▲ betekent meer dan de periode ervoor, ▼ minder, = ongeveer gelijk. **Exporteren naar spreadsheet (CSV)** downloadt één regel per dag, sinds de start.

Het is een schatting: zie [03 · Hoe het werkt](03-how-it-works.nl.md#de-teller-meerwaarde).

**Vandaag**

Dit venster opent als je op **Nog te besparen tot einde &lt;dag&gt; (24:00)** tikt.

<p align="center"><img src="images/today.nl.png" width="60%" alt="Vandaag"></p>

De kalenderdag van 00:00 tot 24:00. **Al bespaard** is wat Batterijplan sinds middernacht bespaarde, **Nog te verwachten** wat het plan tot 24:00 nog verwacht, en **Dagtotaal** die twee samen. De grafiek toont de besparing over de dag: doorgetrokken is al bespaard, gestippeld is verwacht. Daaronder vandaag en de laatste 7 dagen, met het gemiddelde en de beste dag.

**Advies voor HBC**

<p align="center"><img src="images/advice.nl.png" width="60%" alt="Advies voor HBC"></p>

Het advies voor *cheapest hrs*, *expensive hrs* en *Solar reserved for house*, na 7 dagen meten. De schakelaar *HBC-instellingen automatisch* staat ook hier (standaard uit): die zet de drie HBC-instellingen op het advies en zet jouw eigen waarden terug als je hem uitzet. Zie [03 · Hoe het werkt](03-how-it-works.nl.md).

**Instellingen**

<p align="center"><img src="images/settings.nl.png" width="60%" alt="Instellingen"></p>

Vijf tegels. Op elke tegel zie je kort hoe het staat; tik erop om hem te openen. Elk veld heeft een (i) met uitleg.

| Tegel | Wat staat erin |
|---|---|
| **Batterijen en HBC** | Bruikbare capaciteit, *HBC-instellingen automatisch*, veiligheidsmarge en *Volg de kleuren van Home Assistant*. |
| **Contract en prijzen** | Leverancier, soort contract, ingangsdatum, tarieven, belasting en teruglevering. |
| **Meter en zon** | De sensoren voor net, zon, batterij, laadpaal en zonvoorspelling. Ze staan ook in het venster *Sensoren*. |
| **Sturen en regels** | De zes regels met hun aan/uit-schakelaar. |
| **Aansluiting (Vlaanderen)** | De schakelaar *Vlaanderen*, het capaciteitstarief en een eigen grens. |

- **Controleer mijn installatie** staat bovenaan. Daar zie je of er iets ontbreekt, en waar.
- In het **zoekveld** typ je een woord, bijvoorbeeld *btw* of *marge*. Je krijgt de instellingen die daarbij horen.
- Na een wijziging staat er 10 seconden een balk met **Ongedaan maken**.

**Contract en prijzen**

<p align="center"><img src="images/contract.nl.png" width="60%" alt="Contract en prijzen"></p>

Kies je leverancier en Batterijplan vult de bedragen in. Je ziet meteen wat je nu per kWh betaalt en wat je terugkrijgt. Klopt er iets niet, dan pas je het aan onder **Klopt er iets niet?** Alles erover: [07 · Contracten, daluren en Vlaanderen](07-contracts-and-flanders.nl.md#contract-en-prijzen).

De uitleg per veld staat ook in [01 · Installatie](01-installation.nl.md#stap-3--integratie-toevoegen). Alle instellingen worden door de integratie bewaard: zie [04 · Onderhoud](04-maintenance.nl.md#back-up).

**Rapport**

<p align="center"><img src="images/report-window.nl.png" width="60%" alt="Venster Rapport"></p>

Het venster toont de modus, het komende kwartier, wat er nog te besparen is en wat het heeft opgeleverd. Daaronder staat **Gisteren**: de zon, wat er in en uit de batterij ging, en hoeveel kwartieren de batterij laadde, ontlaadde, vasthield of terugleverde.

**Rapport openen** toont het hele rapport op een eigen pagina, met bovenaan **← Terug naar Home Assistant**. **Downloaden (.html)** bewaart het. Met **Iets melden** meld je een probleem of een idee.

<p align="center"><img src="images/report.nl.png" width="95%" alt="Rapport"></p>

Het geschreven rapport: samenvatting, status, plan, opbrengst, instellingen, HBC, acties in het plan en de techniek. Het rapport toont ook de capaciteit per jaar, kwartaal en maand.

**Sensoren**

<p align="center"><img src="images/sensors.nl.png" width="60%" alt="Sensoren"></p>

De namen van je sensoren voor net, zon, batterij en (optioneel) laadpaal. Onder elke naam zie je wat die sensor nu meldt. Onderaan de controle *huisverbruik nu*.

**Capaciteit**

<p align="center"><img src="images/capacity.nl.png" width="80%" alt="Capaciteit"></p>

Was je batterij groot genoeg voor de dure kwartieren, en wat had een andere capaciteit opgeleverd? Alles erover: [06 · Capaciteitsadvies](06-capacity.nl.md).

## In beweging

<p align="center"><img src="images/batterijplan-nl.gif" width="80%" alt="Batterijplan in beweging"></p>

## Je eigen dashboard

De entiteiten hebben vaste namen (`sensor.batterijplan`, `switch.batterijplan_live`, enzovoort) en de kaarten worden overal in Home Assistant geladen. Je kunt de kaarten dus ook in je eigen dashboards gebruiken. De kaarten komen in negen bestanden: `batterijplan-cards.js`, `batterijplan-plan-card.js`, `batterijplan-dag-card.js`, `batterijplan-vandaag-cards.js`, `batterijplan-capaciteit-card.js`, `batterijplan-piek-cards.js`, `batterijplan-instellingen-card.js`, `batterijplan-meters-card.js` en `batterijplan-contract-card.js`. De kaarten hebben een optionele instelling `taal` (`nl`, `en` of `de`) die de taal van die kaart bepaalt; zonder die instelling volgt de kaart de taal van je Home Assistant-profiel.

## Na een update

Heeft je browser nog de oude kaarten, dan verschijnt de melding **Nieuwe versie — tik om te verversen**. Tik erop en de pagina laadt opnieuw met de nieuwe kaarten.

## Nieuw in 2.0.0

- **Regels**: nieuwe regels **Laden in elk goedkoop kwartier** en **Verkoopreserve automatisch** (beide standaard uit, alleen bij een dynamisch contract). De statuskaart heeft dan een rij *Verkoopreserve*. Zonmarge, donkere dagen, de meelerende reserve en het verbruik per weekdag werken vanzelf. Zie [08 · Slimmer rekenen](08-calculation.nl.md).
- **Instellingen**: soort contract, tarief, prijzen, terugleververgoeding, nachturen, weekend en feestdagen staan nu in de tegel *Contract en prijzen*. De schakelaar *Vlaanderen*, het capaciteitstarief en een eigen grens in kW staan in de tegel *Aansluiting (Vlaanderen)*.
- **Venster Piek** (alleen zichtbaar met *Vlaanderen* aan): de kaarten *Lopend kwartier* en *Piek deze maand*.
- **Bij een vast contract** tonen het hoofdscherm, het venster *Vandaag* en het *Rapport* tarieven, de verwachte batterijlading en wat de batterij doet in plaats van het plan. Zie [07 · Contracten, daluren en Vlaanderen](07-contracts-and-flanders.nl.md).

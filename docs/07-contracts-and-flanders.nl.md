# 07 · Contracten, daluren en Vlaanderen

*English: [07-contracts-and-flanders.md](07-contracts-and-flanders.md) · Deutsch: [07-contracts-and-flanders.de.md](07-contracts-and-flanders.de.md)*

> **Nieuw in 2.0.0.** Dit hoofdstuk beschrijft de contractvormen en het Vlaamse capaciteitstarief. De nieuwe rekenonderdelen staan in [08 · Slimmer rekenen](08-calculation.nl.md).

**In het kort**
- Je kiest je **leverancier** en je **soort contract**: *Dynamisch*, *Variabel* of *Vast*. Batterijplan vult de bedragen in die het van je leverancier kent. Bij *Variabel* en *Vast* kies je ook een **tarief**: *enkel* of *dubbel*.
- *Dynamisch* werkt zoals voorheen. Bij *Vast* en *Variabel* maakt Batterijplan geen plan op prijs: HBC blijft op **Self-consumption**, en in de daluren van een dubbel tarief laadt het van het net, maar **alleen als dat loont**. Waar hieronder *Vast* staat, geldt het ook voor *Variabel*.
- Het **land** komt uit Home Assistant, of kies je zelf. Btw en energiebelasting vult Batterijplan per land en per jaar in, ook voor 2027.
- Een aparte schakelaar **Vlaanderen (capaciteitstarief)** zet de kwartierberekening voor het Vlaamse capaciteitstarief aan.

## Contract en prijzen

Open *Instellingen* en tik op de tegel **Contract en prijzen**.

<p align="center"><img src="images/contract.nl.png" width="60%" alt="Contract en prijzen"></p>

*Het plaatje is gemaakt met verzonnen gegevens.*

1. Kies je **leverancier**. Kent Batterijplan hem, dan vult het de bedragen in. Bij elk bedrag staat *door Batterijplan ingevuld*.
2. Kies je **soort contract** en vul de **ingangsdatum** in.
3. Kijk of het klopt. Je ziet wat je nu per kWh betaalt, wat je nu terugkrijgt, en wat er vanaf 1 januari 2027 verandert.

Klopt een bedrag niet, open dan **Klopt er iets niet?** en tik op **Aanpassen**. Een bedrag dat je zelf invult gaat altijd voor. Met **Weer automatisch** neemt Batterijplan het weer over.

| Instelling | Wat het doet |
|---|---|
| **Leverancier** | Vult de bedragen voor teruglevering in, en bij Zonneplan ook de inkoopvergoeding. Staat je leverancier er niet bij, typ dan zelf de naam en vul de bedragen in. |
| **Soort contract** | *Dynamisch*: HBC op Dynamic en Batterijplan maakt het plan. *Vast* of *Variabel*: geen plan op prijs. |
| **Ingangsdatum** | De eerste dag van je contract. |
| **Enkel of dubbel tarief** (niet bij *Dynamisch*) | *Enkeltarief*: één prijs de hele dag. *Dubbeltarief*: een normaaltarief en een daltarief. |
| **Je prijs, of normaal- en daltarief** | Je prijzen inclusief belastingen en btw. De velden houden vijf decimalen, want leveranciers geven er vijf. Op het dashboard zie je twee decimalen. |
| **Terugleververgoeding** | Wat je krijgt voor teruggeleverde stroom bij een vast contract. |
| **Inkoopvergoeding** (bij *Dynamisch*) | Wat je leverancier per kWh boven op de beursprijs rekent, zonder btw. |
| **Wat de prijs bevat** | Of de prijzen van je prijsbron *Exclusief BTW*, *Inclusief BTW* of *All-in* zijn. |

Je ziet alleen de regels die bij jouw contract passen. **Toon alles** laat ook de andere regels zien, tot je het venster sluit.

### Leveranciers

| Land | In de lijst |
|---|---|
| **Nederland** | Zonneplan, Frank Energie (met en zonder Slim Terugleveren), NextEnergy, Budget Thuis (vanaf 2027), Innova, ANWB, Coolblue, Budget Energie, Vattenfall, Tibber, Vandebron, Eneco, Essent, Pure Energie, Greenchoice, Energiek, Mega en Powerpeers |
| **België** | Engie, Luminus, EnergyVision, en *maandindex* voor andere leveranciers. De maandprijs vul je zelf in. |
| **Duitsland** | Dynamisch met EEG-vergoeding |

> **Vergelijk de bedragen met je eigen contract.** Ze zijn van 22-12-2026 en leveranciers veranderen ze vaak. Niet elke leverancier noemt zijn bedragen openbaar; dat staat er dan bij. Batterijplan rekent met de bedragen, niet met de naam.

### Btw en energiebelasting

Batterijplan kent deze bedragen, en wisselt op 1 januari vanzelf naar het nieuwe jaar. Ook in een plan dat over de jaarwisseling loopt.

| Land | Btw | Energiebelasting 2026 | Energiebelasting 2027 |
|---|---|---|---|
| **Nederland** | 21 % | € 0,09161 | € 0,08802 |
| **België** | 6 % | € 0,0422 | € 0,0392 |
| **Duitsland** | 19 % | € 0,04996 | € 0,03721 |
| **Oostenrijk** | 20 % | € 0,001 | € 0,015 |

De energiebelasting is per kWh, zonder btw. In Duitsland is het de stroombelasting met drie heffingen erbij. Voor Frankrijk (20 %), Spanje (21 %) en Finland (25,5 %) kent Batterijplan alleen de btw; de energiebelasting vul je daar zelf in.

Zit de belasting al in je inkoopvergoeding, zet de energiebelasting dan op 0. Anders telt ze dubbel.

### Teruglevering

Onder **Waarover je teruglevering betaald krijgt** kies je wat bij je contract hoort:

- **Automatisch**: in Duitsland de vaste vergoeding, in andere landen (en met *Vlaanderen* aan) de marktprijs plus toeslag;
- **Marktprijs**: de kale beursprijs;
- **Marktprijs plus toeslag**: de beursprijs met een bedrag erbij of eraf, in centen per kWh. Een min betekent kosten;
- **Vast bedrag**: altijd hetzelfde bedrag per kWh;
- **Maandindex**: een maandprijs die je zelf invult, zoals in België;
- **Afnameprijs zonder energiebelasting**: zoals Zonneplan het rekent.

Daarnaast kan Batterijplan rekenen met een bonus op de teruglevering (vaste uren, of van zonsopkomst tot zonsondergang), een grens in kWh per jaar, een ander bedrag boven een aantal kWh, een laagste prijs, een nettarief dat per uur verschilt en een deel van de beursprijs. In Duitsland stel je ook in of je bij een negatieve beursprijs niets krijgt. Heb je een sensor die de terugleverprijzen vooruit geeft, per uur of kwartier, dan kun je die kiezen bij **Eigen prijssensor voor teruglevering**.

### Teruglevering bij all-in prijzen

Geeft je prijsbron *All-in* prijzen, dan zitten btw, inkoopvergoeding en energiebelasting er al in. Die krijg je niet terug als je teruglevert. Batterijplan haalt ze er daarom eerst af, en rekent de teruglevering vanaf de beursprijs die overblijft. Tot en met 2.0.0 telde de hele all-in prijs mee, en dat was te hoog.

Een voorbeeld, overdag, met een all-in prijs van € 0,25 per kWh, een inkoopvergoeding van 1,82 cent, een toeslag van 2 cent en een bonus van 10 %:

| | Terugleverprijs |
|---|---|
| Zoals het was | € 0,297 |
| Nu, zonder energiebelasting ingevuld | € 0,229 |
| Nu, met energiebelasting ingevuld | € 0,129 |

Vul bij all-in prijzen dus ook de **energiebelasting** en de **inkoopvergoeding** in, of kies je leverancier. Batterijplan telt ze niet dubbel. Wat je betaalt verandert er niet door.

### Vanaf 1 januari 2027

- **Het salderen stopt in Nederland.** Tot en met 31-12-2026 rekent Batterijplan bij Zonneplan de energiebelasting terug, tot je eigen verbruik. Daarna niet meer.
- **Zonneplan** betaalt dan de kale beursprijs zonder btw. Tussen zonsopkomst en zonsondergang, tot 7500 kWh per jaar, komt de inkoopvergoeding zonder btw (1,65 cent) erbij, en 10 procent over het totaal als dat positief is. Van 2027 tot en met 2029 krijg je minstens de helft van de beursprijs plus inkoopvergoeding, behalve bij een negatieve beursprijs.
- **Deze leveranciers krijgen andere bedragen:** Frank Energie (met Slim Terugleveren), Innova, Tibber, Vandebron, Eneco, Pure Energie, Energiek, Mega en Powerpeers. Bij NextEnergy vervalt de bonus als je een thuisbatterij hebt. Bij Budget Thuis telt de bonus niet voor stroom uit de batterij.
- Dit gaat vanzelf als je je leverancier in Batterijplan hebt gekozen. Een bedrag dat je zelf hebt ingevuld blijft staan.

### Had je Batterijplan al?

Er verandert niets aan je bedragen. Het bedrag voor energiebelasting en inkoop samen heet nu **Inkoopvergoeding**, en de energiebelasting staat op 0, zodat er niets dubbel telt. Alleen met *All-in* prijzen rekent de teruglevering anders, zoals hierboven staat.

Batterijplan vraagt één keer waarover je teruglevering betaald krijgt. Kies je een leverancier, dan zie je eerst wat er verandert en bevestig je dat. Het oude bedrag wordt dan gesplitst in belasting en inkoopvergoeding.

Batterijplan verandert HBC alleen als **Live** aanstaat. Het onthoudt je eigen HBC-strategie en geeft die terug als Live uitgaat of je terug naar *Dynamisch* gaat.

## Wat HBC doet bij een vast contract

- **Buiten de daluren: Self-consumption (NOM, "nul op de meter").** De batterij dekt het huisverbruik en laadt met zonneoverschot, binnen het laad- en ontlaadvermogen van je batterijen.
- **In de daluren van een dubbel tarief: Charge**, van het net tot het laaddoel van HBC, **alleen als het loont** (zie hieronder). Anders blijft HBC de hele tijd op Self-consumption.

### Daluren, weekend en feestdagen

- **Daluren van en tot.** Standaard: **23:00–07:00** in Nederland, **22:00–07:00** in België en andere landen. Sommige netbeheerders beginnen eerder (Enexis: 21:00): stel het uur zelf in.
- In *Contract en prijzen* staan ook twee schakelaars: **Weekend als daluren** en **Feestdagen als daluren**. In Nederland staan ze standaard allebei aan. In België staat het weekend standaard aan en de feestdagen uit. In andere landen staan ze allebei uit. Had je Batterijplan al, dan verandert er niets aan wat je had. Kijk op je contract wat voor jou geldt.
  - Nederland: 1 januari, 2e paasdag, Koningsdag (27 april, 26 april als de 27e een zondag is), Hemelvaart, 2e pinksterdag, 25 en 26 december.
  - België: 1 januari, paasmaandag, 1 mei, Hemelvaart, pinkstermaandag, 21 juli, 15 augustus, 1 november, 11 november, 25 december.
  - Andere landen: Batterijplan kent daar geen feestdagen.

### Loont laden van het net?

Laden van het net in de daluren loont alleen als het prijsverschil groot genoeg is om de verliezen in de batterij te dekken. Batterijplan gebruikt hiervoor één drempel, **dezelfde als HBC zelf gebruikt**: de HBC-instelling *Dynamic threshold delta* (in ct). Er is geen eigen vaste waarde.

- **Verschil (normaaltarief − daltarief) minstens de drempel:** HBC gaat in de daluren op Charge.
- **Verschil onder de drempel:** HBC blijft op Self-consumption. De briefing zegt: *Laden van het net levert niets op: verschil 2,7 ct, drempel 6,0 ct*, en de regel *Nachtladen* toont *uit (loont niet)*.
- **Uitzondering, Vlaanderen aan:** laden in de daluren mag dan om de reserve voor pieken te vullen, los van het prijsverschil, maar alleen zolang er ruimte is onder de doelgrens.

## Welk contract kies ik?

- **Je hebt een dynamisch contract** (prijs per uur of kwartier): kies *Dynamisch*. HBC staat op Dynamic en Batterijplan maakt het plan. Wil je ook laden buiten de goedkope uren van HBC, zet dan de regel *Laden in elk goedkoop kwartier* aan (zie [08 · Slimmer rekenen](08-calculation.nl.md)).
- **Je hebt een vast contract met één prijs**: kies *Vast* en *Enkeltarief*. HBC blijft op Self-consumption. Laden van het net levert dan niets op, dus dat gebeurt niet.
- **Je hebt een vast contract met een dag- en nachtprijs** (Nederland: normaal- en daltarief, België: dag- en nachtprijs): kies *Vast* en *Dubbeltarief*, en vul beide prijzen in. In de daluren laadt HBC alleen als het verschil minstens de drempel van HBC is.
- **Je woont in Vlaanderen**: kies je contract zoals hierboven, en zet daarnaast de schakelaar *Vlaanderen* aan voor het capaciteitstarief. Dat werkt bij elk contract.
- **Twijfel je?** Kijk op je energierekening: staat er een prijs per uur of kwartier, dan is het dynamisch. Anders is het vast.

### Wat stel je in HBC in?

Volgens de HBC-documentatie (*docs/03-strategies.md*):
- **Dynamisch**: zet HBC op de strategie **Dynamic**. Daarvoor heeft HBC de integratie *Cheapest Energy Hours* en een prijsbron nodig. Kies in Batterijplan het contract **Dynamisch**. Met Live aan zet Batterijplan elk kwartier de Dynamic-standen van HBC.
- **Vast, enkeltarief**: zet HBC op **Self-consumption**. HBC houdt de netmeter dan rond 0 W: de batterij laadt met zonoverschot en levert aan het huis. Kies in Batterijplan het contract **Vast** met **Enkeltarief**.
- **Vast, dubbeltarief**: zet HBC ook op **Self-consumption**. Kies in Batterijplan het contract **Vast** met **Dubbeltarief**. Met Live aan zet Batterijplan HBC in de daluren zelf tijdelijk op *Charge* als nachtladen loont, en daarna weer terug. Je hoeft daarvoor in HBC geen *Timed* in te stellen.

## Land

Batterijplan leest het land uit Home Assistant (*Instellingen → Systeem → Algemeen*). Klopt dat niet voor je contract, kies dan zelf een land in *Contract en prijzen*, onder **Doet Batterijplan zelf**: Nederland, België, Duitsland, Oostenrijk, Frankrijk, Spanje of Finland. Je keuze geldt voor de btw, de energiebelasting, de lijst met leveranciers, de daluren en de feestdagen.

Het land bepaalt ook de woorden: normaaltarief / daltarief in Nederland, dagprijs / nachtprijs in België, HT / NT in Duitsland.

> **Duitsland:** het land moet **DE** zijn voor de Duitse regels (vaste terugleververgoeding).

## Vlaanderen (capaciteitstarief)

De schakelaar **Vlaanderen (capaciteitstarief)** (standaard uit, los van het land van Home Assistant) zet aan:

- de **kwartierberekening** uit je netvermogenssensor (het gemiddelde per kwartier, zoals de meter);
- de **maandpiek**: het hoogste kwartiergemiddelde van je netto afname deze maand;
- de **doelgrens**: de hoogste van je maandpiek tot nu, **2,5 kW** en je eigen grens;
- de **importgrens van HBC** (alleen als Live aanstaat): binnen een kwartier zet Batterijplan het toegestane importvermogen zo dat het kwartier onder de doelgrens blijft (`(budget − al afgenomen) / resterende uren`, minstens 0,5 kW). Het schrijft alleen als de waarde meer dan 100 W verandert en hooguit één keer per minuut, en op elke kwartierwissel gaat het terug naar de doelgrens. Je eigen HBC-waarden (grens aan/uit en waarde) worden onthouden en teruggegeven als Live of Vlaanderen uitgaat.
- alles in **kW** met één decimaal.

Instellingen in de tegel **Aansluiting (Vlaanderen)**: de schakelaar, het capaciteitstarief in €/kW/jaar (standaard 55) en een optionele **eigen grens** in kW (0 = geen).

### De kaarten *Piek deze maand* en *Lopend kwartier*

Ze staan in het venster **Piek** en zijn alleen zichtbaar als Vlaanderen aan staat.

- **Piek deze maand:** per dag de hoogste kwartierpiek (gevulde lijn) met de doelgrens (stippellijn), en een grijze lijn voor de piek die je **zonder batterij** had gehad. Daaronder de maandpieken van de laatste 12 maanden, nieuw naar oud, met een trendpijl, de piek **met** en **zonder** batterij en de besparing van die maand (verschil in kW × tarief ÷ 12). Beide pieken tellen minstens 2,5 kW, zoals Fluvius rekent. Daaronder: het gemiddelde van de laatste 12 maandpieken met en zonder batterij en de besparing per jaar.
- **Lopend kwartier:** het gemiddelde tot nu, wat nog mag en de HBC-grens die nu is ingesteld.

*Zonder batterij* is je netafname plus het batterijvermogen (ontladen +, laden −), met dezelfde kwartierberekening.

## Het hoofdscherm bij een vast contract

- **Briefing:** contract en tarief, de prijs nu, wanneer laden van het net begint of stopt (of dat het niet loont), de weekendregel, de terugleververgoeding en, met Vlaanderen aan, de maandpiek. De regels van het plan staan grijs (*Alleen bij dynamisch contract*). Het blok *Regels* toont bij een dubbel tarief *Nachtladen* en *Weekend als dal*, *Feestdagen als dal*, en *Vlaanderen* als die aan staat: alleen naam en aan/uit.
- **Statuskaart:** de HBC-strategie als *Self-consumption (normaaltarief)* of *Charge (daltarief)*, en de prijs nu met twee decimalen.
- **Grafiek:** de **gemeten lading** van de afgelopen uren, de **verwachte lading** (gestippeld) voor de komende 30 uur, de zonverwachting en de daluren als achtergrondband. Onder de grafiek één gekleurde balk per kwartier: **blauw** laden van het net (dal), **groen** ontladen voor het huis (NOM), **geel** laden met zon, **grijs** niets (batterij leeg of vol). De verwachte lading is een simulatie per kwartier: buiten de daluren Self-consumption met je geleerde huisverbruik en de zonverwachting, in de daluren Charge tot het laaddoel van HBC als dat loont. Verliezen zitten er niet in.
- **Tijdlijn** onder *Wat de batterij doet*, bijvoorbeeld *Nu: dekt je huisverbruik (NOM) · verwacht leeg rond 21:30 · 23:00–07:00 laden van het net tot 9,0 kWh · morgen overdag NOM, zon vult bij*. 'Vandaag', 'morgen' en een weekdagnaam tellen vanaf nu.
- **Venster Vandaag en het Rapport:** geen plan-teksten. Ze tonen het contract, de prijzen, de daluren, of nachtladen loont, het NOM-gedrag en het zelfverbruik via de batterij (kWh naar het huis, geladen met zon, geladen van het net). Met Vlaanderen aan heeft het rapport ook een sectie *Capaciteitstarief (Vlaanderen)*.

### Wat de batterij oplevert bij een vast contract

*Opbrengst* waardeert elk kwartier tegen jouw prijzen: ontladen voor het huis telt tegen de prijs, laden van het net kost de prijs, laden met zon kost de terugleververgoeding die je daardoor niet meer krijgt, en ontladen naar het net levert de terugleververgoeding op.

## Bijwerken vanaf 1.1.0 (of een eerdere pre-release)

Er gaat niets verloren. Bij de eerste start van 2.0.0-dev1:

- een opgeslagen land **BE** zet de schakelaar **Vlaanderen** aan; het land zelf komt nu uit Home Assistant;
- de landinstelling en de proefmodus van de eerdere testversies verdwijnen, met hun entities;
- een contract *dag/nacht* van een eerdere testversie wordt *Vast* met een *dubbeltarief*;
- je geleerde verbruik, de teller en alle andere instellingen blijven zoals ze zijn.

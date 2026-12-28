# 06 · Capaciteitsadvies

*English: [06-capacity.md](06-capacity.md) · Deutsch: [06-capacity.de.md](06-capacity.de.md)*

<p align="center"><img src="images/capacity.nl.png" width="80%" alt="Capaciteit"></p>

Het plaatje is gemaakt met verzonnen gegevens: een batterij van 9,5 kWh, zes weken gemeten.

## Waar het advies antwoord op geeft

Was mijn batterij de afgelopen tijd groot genoeg voor de dure momenten van de dag? En als dat niet zo was: welke bruikbare capaciteit had beter gepast, en wat had dat méér opgeleverd?

Het advies velt geen oordeel. Het rekent geen batterijprijs en geen terugverdientijd. Het laat alleen zien wat er gebeurd is, zodat je zelf kunt beslissen.

## Wat er elke dag wordt gemeten

Elke nacht, als een kalenderdag compleet is (00:00 tot 24:00), maakt Batterijplan één regel voor die dag.

1. **De dure kwartieren van die dag.** Die worden bepaald zoals HBC het zelf doet, met jouw eigen HBC-instellingen:
   - het aantal goedkope en dure uren dat je in HBC hebt ingesteld;
   - het **minimale prijsverschil** dat je in HBC hebt ingesteld (bijvoorbeeld 6 cent). Daarin zitten het verlies bij laden en ontladen en de slijtage al verrekend. Batterijplan voegt daar geen eigen drempel aan toe.
2. **Wat de batterij in die kwartieren had moeten leveren ("nodig").** Per duur kwartier is dat het verbruik van je huis min de zon op dat moment (nooit minder dan 0). Opgeteld over alle dure kwartieren van de dag geeft dat het aantal kWh dat de batterij die dag nodig had.
3. **Wat je batterij kon leveren ("beschikbaar").** Dat is de bruikbare capaciteit die je bij de instellingen hebt ingevuld.
4. **Wat het plan had opgeleverd bij andere capaciteiten.** De dag wordt opnieuw doorgerekend met dezelfde prijzen, hetzelfde verbruik en dezelfde zon, voor elke bruikbare capaciteit van 3 tot 20 kWh. Per capaciteit wordt bewaard wat het plan méér oplevert dan HBC alleen.
   - Wat er om 24:00 minder in de batterij zit dan bij HBC alleen, gaat van de opbrengst af. Dat deel wordt gewaardeerd tegen de goedkoopste inkoopprijs van die dag. Zo telt leegtrekken aan het eind van de dag niet als winst.

## Hoe het advies ontstaat

- **Pas na 7 dagen** komt er een advies. Tot dan staat er alleen hoeveel dagen er al gemeten zijn.
- **Optimaal** is het **gemiddelde** van "nodig" over de gemeten dagen, naar boven afgerond op hele kWh. Er telt maximaal de laatste 28 dagen mee. Vanaf 28 dagen noemen we het advies degelijk; daarvoor is het een eerste schatting.
- **Dagen met te weinig:** dagen waarop nodig meer was dan beschikbaar.
- **Dagen met te veel:** dagen waarop meer dan 15 % van je bruikbare capaciteit ongebruikt bleef.
- **Extra besparing:** de opbrengst bij de optimale capaciteit min de opbrengst bij je huidige capaciteit, opgeteld over de gemeten dagen.

## In de grafiek

Bovenaan kies je **Dagen**, **Weken**, **Maanden**, **Kwartalen** of **Jaar**. Onder de grafiek staan de cijfers van de nieuwste periode.

- **Oranje lijn:** beschikbaar, wat je batterij kon leveren.
- **Paars:** nodig, wat de dure kwartieren vroegen.
- **Groene stippellijn:** ideaal nodig. Bij *Dagen* is dat een lopend gemiddelde: het begint bij de eerste dagen en groeit mee tot 28 dagen.

Komt het paars boven de oranje lijn uit, dan was er meer nodig dan je batterij kon geven.

## Hoe goed past je batterij?

Onder de grafiek staan de **Totalen** van de getoonde perioden:

| Vak | Betekenis |
|---|---|
| Nodig per dag, gemiddeld | Wat de dure kwartieren per dag nodig hadden. |
| Nu beschikbaar | Je bruikbare capaciteit. Daaronder staat *Ideaal nodig*, naar boven afgerond op hele kWh. |
| Opgebracht | Wat Batterijplan met jouw batterij bespaarde. Daaronder staat *Mogelijk*: met de optimale capaciteit van die periode. |
| Benut | Opgebracht gedeeld door mogelijk. |

Dan volgen vier zinnen: op hoeveel dagen er te weinig was, op hoeveel dagen er veel overbleef, het gemiddelde en de hoogste dag, en wat je nu hebt naast wat ideaal is.

Daaronder staat per periode een vakje, de nieuwste vooraan. Het toont wat er nodig was naast wat beschikbaar was, of het **past** of **te klein** is, en wat het opbracht *van* wat mogelijk was.

- Alleen echte dagbedragen worden opgeteld. Er wordt niets doorgerekend naar een hele maand of een heel jaar. Bij een lopende periode staat hoeveel dagen erin zitten, bijvoorbeeld 4/7 dg.
- Wat ideaal nodig is, wordt per periode bepaald. Een winter- en een zomerkwartaal kunnen dus anders uitvallen, en een heel jaar kan *passen* terwijl een winterkwartaal toch iets miste.
- Het teken vooraan (▲, ▼ of =) zegt of je batterij beter, minder goed of even goed paste dan de periode ervoor.
- Een grijs vakje heeft minder dan de helft van de dagen gemeten.

**Voorbeeld (verzonnen gegevens).** In week 51 was er gemiddeld 11,0 kWh per dag nodig, en de batterij heeft er ongeveer 10. Het vakje zegt *te klein*: € 7,05 opgebracht van € 8,10 mogelijk. In week 50 was 9,0 kWh nodig, en dat *past*.

## Waar je op moet letten

- **Het geldt voor het seizoen waarin je meet.** In de winter, met weinig zon, helpt een grotere batterij meestal meer dan in de zomer. Kijk daarom pas naar een heel jaar voordat je iets koopt.
- **Het is een herberekening, geen meting.** De opbrengst bij andere capaciteiten is wat het plan had gedaan. Het werkelijke gedrag van HBC en van je batterij kan iets afwijken.
- **Laadvermogen telt niet mee.** Het advies gaat alleen over kWh, niet over hoe snel de batterij kan laden of ontladen.
- **Je HBC-instellingen zijn leidend.** Verander je in HBC het minimale prijsverschil of het aantal goedkope en dure uren, dan rekent het advies vanaf de volgende dag daarmee.

## Bewaren

- Het capaciteitsadvies is een vast onderdeel van Batterijplan en meet altijd. Je hoeft niets aan te zetten. De schakelaar *Experiment capaciteit* is vervallen; wat je al gemeten had, staat er nog.
- De regels per dag blijven **5 jaar** bewaard. Ze zitten in de back-up van Home Assistant en blijven staan bij een update.
- Dagen die gemist zijn, worden aangevuld zolang de verbruiksgegevens van die dagen nog beschikbaar zijn.

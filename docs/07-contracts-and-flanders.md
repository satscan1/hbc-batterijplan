# 07 · Contracts, off-peak hours and Flanders

*Nederlands: [07-contracts-and-flanders.nl.md](07-contracts-and-flanders.nl.md) · Deutsch: [07-contracts-and-flanders.de.md](07-contracts-and-flanders.de.md)*

> **New in 2.0.0.** This chapter describes the contract forms and the Flemish capacity tariff. The new calculation parts are in [08 · Smarter calculation](08-calculation.md).

**In short**
- You choose your **supplier** and your **kind of contract**: *Dynamic*, *Variable* or *Fixed*. Batterijplan fills in the amounts it knows for your supplier. With *Variable* and *Fixed* you also choose a **rate**: *single* or *dual*.
- *Dynamic* works as before. With *Fixed* and *Variable*, Batterijplan makes no plan on price: HBC stays on **Self-consumption**, and in the off-peak hours of a dual rate it charges from the grid, but **only when that pays**. Where it says *Fixed* below, it also holds for *Variable*.
- The **country** comes from Home Assistant, or you choose it yourself. Batterijplan fills in VAT and energy tax per country and per year, also for 2027.
- A separate switch **Flanders (capacity tariff)** turns on the quarter-hour calculation for the Flemish capacity tariff.

## Contract and prices

Open *Settings* and tap the tile **Contract and prices**.

<p align="center"><img src="images/contract.en.png" width="60%" alt="Contract and prices"></p>

*The picture is made with invented data.*

1. Choose your **supplier**. If Batterijplan knows it, the amounts are filled in for you. Each amount says *filled in by Batterijplan*.
2. Choose your **kind of contract** and fill in the **start date**.
3. Check whether it is right. You see what you pay per kWh now, what you get back now, and what changes from 1 January 2027.

If an amount is wrong, open **Is something not right?** and tap **Change**. An amount you fill in yourself always wins. With **Automatic again** Batterijplan takes it over again.

| Setting | What it does |
|---|---|
| **Supplier** | Fills in the amounts for feed-in, and with Zonneplan the purchase fee as well. If your supplier is not in the list, type the name yourself and fill in the amounts. |
| **Kind of contract** | *Dynamic*: HBC on Dynamic and Batterijplan makes the plan. *Fixed* or *Variable*: no plan on price. |
| **Start date** | The first day of your contract. |
| **Single or dual rate** (not with *Dynamic*) | *Single rate*: one price all day. *Dual rate*: a normal rate and an off-peak rate. |
| **Your price, or normal and off-peak rate** | Your prices including taxes and VAT. The fields keep five decimals, because suppliers quote five. The dashboard shows two decimals. |
| **Feed-in price** | What you get for fed-in electricity under a fixed contract. |
| **Purchase fee** (with *Dynamic*) | What your supplier charges per kWh on top of the market price, without VAT. |
| **What the price contains** | Whether the prices of your price source are excluding VAT, including VAT or *All-in*. |

You only see the rows that fit your contract. **Show everything** also shows the other rows, until you close the window.

### Suppliers

| Country | In the list |
|---|---|
| **Netherlands** | Zonneplan, Frank Energie (with and without Slim Terugleveren), NextEnergy, Budget Thuis (from 2027), Innova, ANWB, Coolblue, Budget Energie, Vattenfall, Tibber, Vandebron, Eneco, Essent, Pure Energie, Greenchoice, Energiek, Mega and Powerpeers |
| **Belgium** | Engie, Luminus, EnergyVision, and *monthly index* for other suppliers. You fill in the monthly price yourself. |
| **Germany** | Dynamic with EEG compensation |

> **Compare the amounts with your own contract.** They date from 22-12-2026 and suppliers change them often. Not every supplier publishes its amounts; if so, the screen says it. Batterijplan calculates with the amounts, not with the name.

### VAT and energy tax

Batterijplan knows these amounts, and moves to the new year by itself on 1 January. Also in a plan that runs over New Year.

| Country | VAT | Energy tax 2026 | Energy tax 2027 |
|---|---|---|---|
| **Netherlands** | 21 % | € 0.09161 | € 0.08802 |
| **Belgium** | 6 % | € 0.0422 | € 0.0392 |
| **Germany** | 19 % | € 0.04996 | € 0.03721 |
| **Austria** | 20 % | € 0.001 | € 0.015 |

The energy tax is per kWh, without VAT. In Germany it is the electricity tax with three levies added. For France (20 %), Spain (21 %) and Finland (25.5 %) Batterijplan only knows the VAT; there you fill in the energy tax yourself.

If the tax is already in your purchase fee, set the energy tax to 0. Otherwise it counts twice.

### Feed-in

Under **What your feed-in is paid on** you choose what belongs to your contract:

- **Automatic**: in Germany the fixed compensation, in other countries (and with *Flanders* on) the market price plus add-on;
- **Market price**: the bare market price;
- **Market price plus add-on**: the market price with an amount added or taken off, in cents per kWh. A minus means costs;
- **Fixed amount**: always the same amount per kWh;
- **Monthly index**: a monthly price you fill in yourself, as in Belgium;
- **Purchase price without energy tax**: the way Zonneplan calculates it.

Batterijplan can also work with a bonus on the feed-in (fixed hours, or from sunrise to sunset), a limit in kWh per year, another amount above a number of kWh, a lowest price, a network tariff that differs per hour and a part of the market price. In Germany you also set whether you get nothing at a negative market price. If you have a sensor that gives the feed-in prices ahead, per hour or quarter, you can choose it under **Own price sensor for feed-in**.

### Feed-in with all-in prices

If your price source gives *All-in* prices, VAT, purchase fee and energy tax are already in them. You do not get those back when you feed in. So Batterijplan takes them off first, and works out the feed-in price from the market price that remains. Up to and including 2.0.0 the whole all-in price counted, and that was too high.

An example, during the day, with an all-in price of € 0.25 per kWh, a purchase fee of 1.82 cents, an add-on of 2 cents and a bonus of 10 %:

| | Feed-in price |
|---|---|
| As it was | € 0.297 |
| Now, without the energy tax filled in | € 0.229 |
| Now, with the energy tax filled in | € 0.129 |

So with all-in prices, also fill in the **energy tax** and the **purchase fee**, or choose your supplier. Batterijplan does not count them twice. What you pay does not change.

### From 1 January 2027

- **Net metering (salderen) ends in the Netherlands.** Up to and including 31-12-2026 Batterijplan counts the energy tax back with Zonneplan, up to your own use. After that it does not.
- **Zonneplan** then pays the bare market price without VAT. Between sunrise and sunset, up to 7,500 kWh per year, the purchase fee without VAT (1.65 cents) is added, plus 10 percent of the total if that is positive. From 2027 up to and including 2029 you get at least half of the market price plus purchase fee, except at a negative market price.
- **These suppliers get other amounts:** Frank Energie (with Slim Terugleveren), Innova, Tibber, Vandebron, Eneco, Pure Energie, Energiek, Mega and Powerpeers. With NextEnergy the bonus ends if you have a home battery. With Budget Thuis the bonus does not count for power from the battery.
- This goes by itself if you chose your supplier in Batterijplan. An amount you filled in yourself stays.

### Did you already use Batterijplan?

Nothing changes in your amounts. The amount for energy tax and purchase together is now called **Purchase fee**, and the energy tax is 0, so nothing counts twice. Only with *All-in* prices is feed-in calculated differently, as described above.

Batterijplan asks once what your feed-in is paid on. When you choose a supplier, you first see what changes and you confirm it. The old amount is then split into tax and purchase fee.

Batterijplan only changes HBC while **Live** is on. It remembers your own HBC strategy and gives it back when Live goes off or you go back to *Dynamic*.

## What HBC does under a Fixed contract

- **Outside the off-peak hours: Self-consumption (NOM, "zero on the meter").** The battery covers the house use and charges with a solar surplus, within the charge and discharge power of your batteries.
- **In the off-peak hours of a dual rate: Charge**, from the grid up to the HBC charge target, **only when it pays** (see below). Otherwise HBC stays on Self-consumption all the time.

### Off-peak hours, weekend and public holidays

- **Off-peak hours from and until.** Default: **23:00–07:00** in the Netherlands, **22:00–07:00** in Belgium and other countries. Some grid operators start earlier (Enexis: 21:00): set the hour yourself.
- In *Contract and prices* there are also two switches: **Weekend off-peak** and **Public holidays off-peak**. In the Netherlands both are on by default. In Belgium the weekend is on and public holidays are off. In other countries both are off. If you already used Batterijplan, nothing changes for you. Check your contract to see what applies.
  - Netherlands: 1 January, Easter Monday, King's Day (27 April, 26 April when the 27th is a Sunday), Ascension Day, Whit Monday, 25 and 26 December.
  - Belgium: 1 January, Easter Monday, 1 May, Ascension Day, Whit Monday, 21 July, 15 August, 1 November, 11 November, 25 December.
  - Other countries: Batterijplan knows no public holidays there.

### Does charging from the grid pay?

Charging from the grid in the off-peak hours only pays when the price difference is large enough to cover the losses in the battery. Batterijplan uses one threshold for this, **the same threshold HBC itself uses**: the HBC setting *Dynamic threshold delta* (in ct). It has no fixed value of its own.

- **Difference (normal rate − off-peak rate) at least the threshold:** HBC goes to Charge in the off-peak hours.
- **Difference below the threshold:** HBC stays on Self-consumption. The briefing says: *Charging from the grid does not pay: difference 2.7 ct, threshold 6.0 ct*, and the rule *Night charging* shows *off (not worth it)*.
- **Exception, Flanders on:** charging in the off-peak hours may fill the reserve for peaks, whatever the price difference, but only while there is room under the target limit.

## Which contract do I choose?

- **You have a dynamic contract** (price per hour or quarter): choose *Dynamic*. HBC is on Dynamic and Batterijplan makes the plan. To also charge outside HBC's cheap hours, turn on the rule *Charge in any cheap quarter* (see [08 · Smarter calculation](08-calculation.md)).
- **You have a fixed contract with one price**: choose *Fixed* and *Single rate*. HBC stays on Self-consumption. Charging from the grid earns nothing then, so it does not happen.
- **You have a fixed contract with a day and a night price** (Netherlands: normal and off-peak rate, Belgium: day and night price): choose *Fixed* and *Dual rate*, and fill in both prices. In the off-peak hours HBC only charges when the difference is at least HBC's threshold.
- **You live in Flanders**: choose your contract as above, and also turn on the switch *Flanders* for the capacity tariff. It works with every contract.
- **Not sure?** Look at your energy bill: a price per hour or quarter means dynamic. Otherwise it is fixed.

### What do you set in HBC?

According to the HBC documentation (*docs/03-strategies.md*):
- **Dynamic**: set HBC to the strategy **Dynamic**. HBC then needs the integration *Cheapest Energy Hours* and a price source. In Batterijplan choose the contract **Dynamic**. With Live on, Batterijplan sets HBC's Dynamic modes every quarter.
- **Fixed, single rate**: set HBC to **Self-consumption**. HBC then keeps the grid meter around 0 W: the battery charges with solar surplus and supplies the house. In Batterijplan choose the contract **Fixed** with **Single rate**.
- **Fixed, dual rate**: set HBC to **Self-consumption** as well. In Batterijplan choose the contract **Fixed** with **Dual rate**. With Live on, Batterijplan itself puts HBC on *Charge* in the off-peak hours when night charging pays, and back afterwards. You do not need to set *Timed* in HBC for this.

## Country

Batterijplan reads the country from Home Assistant (*Settings → System → General*). If that is not right for your contract, choose a country yourself in *Contract and prices*, under **Batterijplan does this itself**: Netherlands, Belgium, Germany, Austria, France, Spain or Finland. Your choice counts for VAT, energy tax, the list of suppliers, the off-peak hours and the public holidays.

The country also decides the words: normal rate / off-peak rate in the Netherlands, day price / night price in Belgium, HT / NT in Germany.

> **Germany:** the country must be **DE** for the German rules (fixed feed-in tariff).

## Flanders (capacity tariff)

The switch **Flanders (capacity tariff)** (default off, independent of the Home Assistant country) turns on:

- the **quarter-hour calculation** from your grid power sensor (the average per quarter of an hour, like the meter);
- the **monthly peak**: the highest quarter-hour average of your net grid import this month;
- the **target limit**: the highest of your monthly peak so far, **2.5 kW** and your own limit;
- the **HBC import limit** (only while Live is on): inside a quarter Batterijplan sets the allowed import power so that the quarter stays under the target limit (`(budget − already imported) / hours left`, at least 0.5 kW). It writes only when the value changes by more than 100 W and at most once a minute, and at every quarter change it goes back to the target limit. Your own HBC values (limit on/off and value) are remembered and given back when Live goes off or Flanders goes off.
- everything in **kW** with one decimal.

Settings in the tile **Grid connection (Flanders)**: the switch, the capacity tariff in €/kW/year (default 55) and an optional **own limit** in kW (0 = none).

### The cards *Peak this month* and *Running quarter*

They sit in the window **Peak** and are only visible while Flanders is on.

- **Peak this month:** per day the highest quarter-hour peak (filled line) with the target limit (dotted line), and a grey line for the peak you would have had **without the battery**. Below it the monthly peaks of the last 12 months, newest first, with a trend arrow, the peak **with** and **without** battery and the saving of that month (difference in kW × tariff ÷ 12). Both peaks count at least 2.5 kW, as Fluvius counts. Underneath: the average of the last 12 monthly peaks with and without the battery, and the saving per year.
- **Running quarter:** the average so far, what is still allowed, and the HBC limit that is set now.

*Without battery* is your grid import plus the battery power (discharging +, charging −), with the same quarter-hour calculation.

## The main screen under a Fixed contract

- **Briefing:** contract and rate, the price now, when charging from the grid starts or stops (or that it does not pay), the weekend rule, the feed-in price and, with Flanders on, the monthly peak. The rules of the plan are greyed out (*Only with a dynamic contract*). The block *Rules* shows *Night charging* and *Weekend off-peak*, *Public holidays off-peak* with a dual rate, and *Flanders* when it is on: name and on/off only.
- **Status card:** the HBC strategy as *Self-consumption (normal rate)* or *Charge (off-peak rate)*, and the price now with two decimals.
- **Chart:** the **measured charge** of the last hours, the **expected charge** (dashed) for the next 30 hours, the sun forecast and the off-peak hours as a background band. Under the chart one coloured bar per quarter: **blue** charging from the grid (off-peak), **green** discharging for the house (NOM), **yellow** charging with solar, **grey** nothing (battery empty or full). The expected charge is a simulation per quarter: outside the off-peak hours Self-consumption with your learned house use and the solar forecast, in the off-peak hours Charge up to the HBC charge target when it pays. Losses are not modelled.
- **Timeline** under *What the battery does*: for example *Now: covers your house use (NOM) · expected empty around 21:30 · 23:00–07:00 charging from the grid up to 9.0 kWh · tomorrow daytime NOM, sun tops up*. 'Today', 'tomorrow' and a weekday name are counted from now.
- **Window Today and the Report:** no plan texts. They show the contract, the prices, the off-peak hours, whether night charging pays, the NOM behaviour and the self-consumption via the battery (kWh to the house, charged with solar, charged from the grid). With Flanders on the report also has a section *Capacity tariff (Flanders)*.

### What the battery earns under a Fixed contract

*Earnings* values every quarter at your prices: discharging for the house counts at the price, charging from the grid costs the price, charging with solar costs the feed-in price you no longer get, and discharging into the grid earns the feed-in price.

## Updating from 1.1.0 (or an earlier pre-release)

Nothing is lost. At the first start of 2.0.0-dev1:

- a stored country **BE** turns the **Flanders** switch on; the country itself now comes from Home Assistant;
- the country setting and the trial mode of the earlier test builds disappear, together with their entities;
- a contract *day/night* of an earlier test build becomes *Fixed* with a *dual rate*;
- your learned usage, the counter and all other settings stay as they are.

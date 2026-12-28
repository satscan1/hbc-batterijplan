# 06 · Capacity advice

*Nederlands: [06-capacity.nl.md](06-capacity.nl.md) · Deutsch: [06-capacity.de.md](06-capacity.de.md)*

<p align="center"><img src="images/capacity.en.png" width="80%" alt="Capacity"></p>

The picture is made with invented data: a 9.5 kWh battery, six weeks measured.

## What the advice answers

Was my battery big enough for the expensive moments of the day lately? And if it was not: which usable capacity would have fitted better, and how much more would that have earned?

The advice makes no judgement. It uses no battery price and no payback time. It only shows what happened, so you can decide for yourself.

## What is measured each day

Every night, once a calendar day is complete (00:00 to 24:00), Batterijplan writes one record for that day.

1. **The expensive quarters of that day.** They are determined the way HBC does it, with your own HBC settings:
   - the number of cheap and expensive hours you set in HBC;
   - the **minimum price difference** you set in HBC (for example 6 cents). That already covers the loss when charging and discharging and the wear. Batterijplan adds no threshold of its own.
2. **What the battery should have delivered in those quarters ("needed").** For each expensive quarter this is your house use minus the sun at that moment (never below 0). Added up over all expensive quarters of the day, that is the number of kWh the battery needed that day.
3. **What your battery could deliver ("available").** This is the usable capacity you entered in the settings.
4. **What the plan would have earned at other capacities.** The day is recalculated with the same prices, the same use and the same sun, for every usable capacity from 3 to 20 kWh. For each capacity, how much more the plan earns than HBC alone is kept.
   - Whatever is left less in the battery at 24:00 than with HBC alone is subtracted from the earnings. That part is valued at the cheapest purchase price of that day. This way, emptying the battery at the end of the day does not count as a gain.

## How the advice is formed

- **Only after 7 days** is there an advice. Until then it only shows how many days have been measured.
- **Optimal** is the **average** of "needed" over the measured days, rounded up to whole kWh. At most the last 28 days count. From 28 days we call the advice solid; before that it is a first estimate.
- **Days with too little:** days on which needed was more than available.
- **Days with too much:** days on which more than 15 % of your usable capacity remained unused.
- **Extra savings:** the earnings at the optimal capacity minus the earnings at your current capacity, added up over the measured days.

## In the chart

At the top you choose **Days**, **Weeks**, **Months**, **Quarters** or **Year**. Below the chart are the figures of the newest period.

- **Orange line:** available, what your battery could deliver.
- **Purple:** needed, what the expensive quarters asked for.
- **Green dashed line:** ideal needed. With *Days* this is a rolling average: it starts with the first days and grows along up to 28 days.

When the purple rises above the orange line, more was needed than your battery could give.

## How well does your battery fit?

Below the chart are the **Totals** of the periods shown:

| Box | Meaning |
|---|---|
| Needed per day, average | What the expensive quarters needed per day. |
| Available now | Your usable capacity. Below it is *Ideal needed*, rounded up to whole kWh. |
| Earned | What Batterijplan saved with your battery. Below it is *Possible*: with the optimal capacity of that period. |
| Used | Earned divided by possible. |

Then there are four sentences: on how many days there was too little, on how many days a lot was left, the average and the highest day, and what you have now next to what is ideal.

Below that there is a box per period, newest first. It shows what was needed next to what was available, whether it **fits** or is **too small**, and what it earned *of* what was possible.

- Only real day amounts are added up. Nothing is extrapolated to a whole month or a whole year. A running period shows how many days are in it, for example 4/7 d.
- What is ideally needed is determined per period. A winter quarter and a summer quarter can therefore turn out differently, and a whole year can *fit* while a winter quarter still missed something.
- The sign in front (▲, ▼ or =) says whether your battery fitted better, less well or the same as the period before.
- A grey box has fewer than half of its days measured.

**Example (invented data).** In week 51 an average of 11.0 kWh per day was needed, and the battery has about 10. The box says *too small*: € 7.05 earned of € 8.10 possible. In week 50 it was 9.0 kWh, and that *fits*.

## What to keep in mind

- **It applies to the season in which you measure.** In winter, with little sun, a bigger battery usually helps more than in summer. So look at a whole year before you buy anything.
- **It is a recalculation, not a measurement.** The earnings at other capacities are what the plan would have done. The real behaviour of HBC and your battery can differ slightly.
- **Charge power does not count.** The advice is only about kWh, not about how fast the battery can charge or discharge.
- **Your HBC settings lead.** If you change the minimum price difference or the number of cheap and expensive hours in HBC, the advice uses them from the next day.

## Keeping data

- The capacity advice is a fixed part of Batterijplan and always measures. You do not have to turn anything on. The switch *Capacity experiment* is gone; what you had already measured is still there.
- The day records are kept for **5 years**. They are part of the Home Assistant backup and stay in place on an update.
- Days that were missed are filled in as long as the usage data of those days is still available.

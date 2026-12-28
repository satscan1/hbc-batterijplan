# 02 · The dashboard

*Nederlands: [02-dashboard.nl.md](02-dashboard.nl.md) · Deutsch: [02-dashboard.de.md](02-dashboard.de.md)*

**In short**
- The dashboard comes with the integration. It is in the sidebar as **Batterijplan**, at `/batterijplan`. The cards are built in: no resource, no file, nothing to paste.
- The start page answers one question: *what is Batterijplan doing now, and does it get more out of the battery than HBC alone?* Everything fits on one screen.
- At the top there is a row of buttons. The meters, the earnings, the report, the advice for HBC, the settings, the sensors and the capacity advice sit behind a button and open as a window.
- Every custom card has an **(i)** next to its title, and on the status card and in the settings every line has one too. Click it for the *How to read this?* window. Hover over a number with a dotted underline for a short note.
- The colours are the same everywhere. The legend of the chart explains them.

<p align="center"><img src="images/dashboard-overview-en.png" width="95%" alt="Batterijplan dashboard"></p>

The pictures on this page are made with invented data. They say so themselves: *Demo · invented data*. The amounts are example figures.

1. **Live**: on = Batterijplan steers HBC. Off = shadow mode: it calculates along, but steers nothing.
2. **Buttons**: Meters, Earnings, Report, Advice HBC, Settings and Sensors. Each button opens a window. The orange dot on **Advice HBC** means that *cheapest hrs*, *expensive hrs* or *Solar reserved for house* differs from the advice (by at least 1 hour or 1 kWh).
3. **Status card**: mode, learning usage, HBC strategy, next quarter and advice house use. The (i) behind each line explains it.
4. **Briefing and plan**: what is in the battery now, what the plan does in the next quarter, and the difference in cost with HBC alone until the end of the plan.
5. **Rules**: the six rules (*Extra charging from the grid*, *Discharging outside HBC hours*, *Holding for later*, *Feeding in*, *Charge in any cheap quarter*, *Sell reserve automatic*), each with its own on/off switch.
6. **Where Batterijplan steers**: the blocks in which the plan does something different from HBC, with a colour for each action and the price.
7. **Bare price now and the electricity cost until the end of the plan**: HBC next to Batterijplan.
8. **Still to save until end of &lt;day&gt; (24:00)**: what Batterijplan still saves compared with HBC alone, from now until the end of the plan. Tap it for the *Today* window.
9. **Battery**: how many kWh are in the battery now, with the expected charge below it.
10. **Capacity**: does your battery fit your house?
11. **Discord** (blue border, on the right): opens the SatScan Discord in a new tab.

## The row of buttons

| Button | What it does |
|---|---|
| **Live** (its own switch, at the front) | Green and on = Batterijplan steers HBC. Off = shadow mode: it calculates along, but steers nothing. |
| **Meters** | Opens *Live*: what house, sun, grid and battery do now, with a chart of the last minutes. |
| **Earnings** | Opens *What does it earn*: days, weeks, months, quarters and years. |
| **Report** | Opens the report of the plan. |
| **Advice HBC** | Opens *Advice for HBC*. |
| **Settings** | Opens the settings, with five tiles. See [Settings](#windows-behind-the-buttons). |
| **Sensors** | Opens the sensor names, the check *house usage now* and the explanation. |
| **Peak** (only with *Flanders* on) | Opens *Running quarter* and *Peak this month*. See [07 · Contracts, off-peak hours and Flanders](07-contracts-and-flanders.md). |
| **Capacity** | Opens the capacity advice. See [06 · Capacity advice](06-capacity.md). |
| **Discord** (blue border, far right) | Opens the SatScan Discord in a new tab. |

The window *Today* has no button of its own. You open it by tapping **Still to save until end of &lt;day&gt; (24:00)**.

An **orange dot** on a button means: there is something to do here. For example a setting that is not filled in or a sensor that reports nothing. No dot means everything is set up correctly.

You close a window with **‹ Back** or ✕ at the top, by clicking next to it or with Esc. You close the *How to read this?* window the same way; you then return to where you were.

## Status card

At the top the logo, the name and the version, with the question Batterijplan answers. Every line has an **(i)** on the right with an explanation.

| Line | Meaning |
|---|---|
| Mode | **live** — steers HBC, or **shadow** — calculates along, steers nothing. |
| Learning usage | While learning, for example "learning · day 3 of 7 · forecast fair". After 7 days: "done learning · forecast good". |
| HBC strategy | Must be **Dynamic**. Shows something else? Then Batterijplan steers nothing. |
| Next quarter | What the plan does in the next quarter of an hour, next to what HBC alone would do. |

**The forecast** says how well the learned usage matches the real usage, per block of 3 hours. You only see a verdict, not a percentage:

| Verdict | Colour |
|---|---|
| still measuring | normal text |
| variable | normal text |
| fair | light green |
| good | green |
| very good | dark green |
| excellent | the darkest green |

## The briefing

- At the top three numbers: **Bare price now**, **Still to save until end of &lt;day&gt; (24:00)** and **In the battery now**.
- *In the battery now* follows the battery live (steps of 0.1 kWh); the plan and the chart keep the planned charge.
- Then **Where Batterijplan steers**: the blocks in words in which the plan does something different from HBC, for example "Tue 08:30–10:30 holding for later". Nothing to do: HBC does its usual thing.
- On the right the **Rules**: the six rules, each with its own on/off switch. See [03 · How it works](03-how-it-works.md#the-rules).
- The plan covers the next 36 hours at most. Tomorrow appears as soon as HBC has tomorrow's prices (usually around 13:00).

## The chart

The chart is across the full width and shows HBC alone and Batterijplan side by side.

- The grey line is the bare electricity price per quarter, as HBC gives it.
- The coloured areas are the quarters in which Batterijplan does something.
- The **charge** in kWh: what the battery would do with HBC alone, and what it does with the plan. The expected sun is the Solcast best estimate.
- The line *Now* splits the past from the future. Left of it you see the last 24 hours: the price, the measured charge, the measured solar, the forecast of earlier today, and in the Plan bar what the plan chose (with *Live* off this is calculated only). Purple in that bar means charging with solar. Gaps in the measured solar after a restart are filled from the history of Home Assistant.
- The **date picker** is on the right in the header. Choose *Now* or another day and browse with ‹ ›.
- The header shows the numbers: the facts, the saving and the kWh.
- Hover over the chart (on a phone: tap it). A vertical line follows your pointer and a small box shows for that quarter: the time, the bare price (ct), the expected solar in kW (the normal estimate and the cautious estimate the plan uses), the charge of HBC and of Batterijplan (kWh), and what HBC and Batterijplan do. Only the line and the box move; the card is not redrawn. On a phone the box goes away when you tap elsewhere.

**The difference with HBC alone** is shown in euros. More than 0 shows as **+ € 0.35** in green, exactly 0 as **€ 0.00** in grey, less than 0 as **– € 0.02** in orange. The same rule applies to the amounts in *What does it earn*.

## Windows behind the buttons

**Meters**

<p align="center"><img src="images/meters.en.png" width="80%" alt="Meters"></p>

What is happening right now, in the window *Live*:

- **House**, **Solar**, **Grid** and **Battery remaining**: the power now, and how long the battery can go on at this power.
- **Power flow**: from where to where the electricity runs.
- **Zero Grid, last 5 minutes (W)**: the blue line is the grid, the green one the battery. When the blue line runs close to zero, it goes well. With **30 min** you see a longer stretch. The line below the chart always counts the last 30 minutes.

**What does it earn**

<p align="center"><img src="images/earnings.en.png" width="60%" alt="What does it earn"></p>

Five tabs: **Days**, **Weeks**, **Months**, **Quarters** and **Year**. Each tab shows the periods from new to old, with a trend arrow and a bar.

| Line | Meaning |
|---|---|
| Earned | What Batterijplan added on top of HBC alone while it was really steering (*Live* on). |
| Average per day | The same, per day. |
| Best day | The day that added the most. |
| This contract year | The same, from the start date of your contract year. |
| Quarters discharged / held / fed in | How often Batterijplan did each of the three things. |

▲ means more than the period before, ▼ less, = about the same. **Export to spreadsheet (CSV)** downloads one line per day, since the start.

It is an estimate: see [03 · How it works](03-how-it-works.md#the-counter-added-value).

**Today**

This window opens when you tap **Still to save until end of &lt;day&gt; (24:00)**.

<p align="center"><img src="images/today.en.png" width="60%" alt="Today"></p>

The calendar day from 00:00 to 24:00. **Saved so far** is what Batterijplan saved since midnight, **Still expected** what the plan still expects until 24:00, and **Day total** both together. The chart shows the saving over the day: solid is saved, dashed is expected. Below it today and the last 7 days, with the average and the best day.

**Advice for HBC**

<p align="center"><img src="images/advice.en.png" width="60%" alt="Advice for HBC"></p>

The advice for *cheapest hrs*, *expensive hrs* and *Solar reserved for house*, after 7 days of measuring. The switch *Auto-adjust HBC settings* is here too (off by default): it sets the three HBC settings to the advice and puts your own values back when you turn it off. See [03 · How it works](03-how-it-works.md).

**Settings**

<p align="center"><img src="images/settings.en.png" width="60%" alt="Settings"></p>

Five tiles. Each tile shows briefly how things stand; tap it to open it. Every field has an (i) with an explanation.

| Tile | What is in it |
|---|---|
| **Batteries and HBC** | Usable capacity, *Auto-adjust HBC settings*, safety margin and *Follow the colours of Home Assistant*. |
| **Contract and prices** | Supplier, kind of contract, start date, rates, tax and feed-in. |
| **Meter and solar** | The sensors for grid, sun, battery, EV charger and solar forecast. They are also in the window *Sensors*. |
| **Control and rules** | The six rules with their on/off switch. |
| **Grid connection (Flanders)** | The switch *Flanders*, the capacity tariff and an own limit. |

- **Check my installation** is at the top. There you see whether something is missing, and where.
- In the **search field** you type a word, for example *VAT* or *margin*. You get the settings that go with it.
- After a change there is a bar with **Undo** for 10 seconds.

**Contract and prices**

<p align="center"><img src="images/contract.en.png" width="60%" alt="Contract and prices"></p>

Choose your supplier and Batterijplan fills in the amounts. You see at once what you pay per kWh now and what you get back. Is something wrong, change it under **Is something not right?** Everything about it: [07 · Contracts, off-peak hours and Flanders](07-contracts-and-flanders.md#contract-and-prices).

The explanation for each field is also in [01 · Installation](01-installation.md#step-3--add-the-integration). All settings are kept by the integration: see [04 · Maintenance](04-maintenance.md#back-up).

**Report**

<p align="center"><img src="images/report-window.en.png" width="60%" alt="Report window"></p>

The window shows the mode, the next quarter, what there is still to save and what it has earned. Below that is **Yesterday**: the sun, what went into and out of the battery, and in how many quarters the battery charged, discharged, held or fed in.

**Open report** shows the whole report on a page of its own, with **← Back to Home Assistant** at the top. **Download (.html)** saves it. With **Report something** you report a problem or an idea.

<p align="center"><img src="images/report.en.png" width="95%" alt="Report"></p>

The written report: summary, status, plan, earnings, settings, HBC, actions in the plan and the technical details. The report also shows the capacity per year, quarter and month.

**Sensors**

<p align="center"><img src="images/sensors.en.png" width="60%" alt="Sensors"></p>

The names of your sensors for grid, sun, battery and (optionally) EV charger. Below each name you see what that sensor reports now. At the bottom the check *house usage now*.

**Capacity**

<p align="center"><img src="images/capacity.en.png" width="80%" alt="Capacity"></p>

Was your battery big enough for the expensive quarters, and what would another capacity have earned? Everything about it: [06 · Capacity advice](06-capacity.md).

## In motion

<p align="center"><img src="images/batterijplan-en.gif" width="80%" alt="Batterijplan in motion"></p>

## Your own dashboard

The entities have fixed names (`sensor.batterijplan`, `switch.batterijplan_live`, and so on) and the cards are loaded everywhere in Home Assistant. You can therefore also use the cards in your own dashboards. The cards come in nine files: `batterijplan-cards.js`, `batterijplan-plan-card.js`, `batterijplan-dag-card.js`, `batterijplan-vandaag-cards.js`, `batterijplan-capaciteit-card.js`, `batterijplan-piek-cards.js`, `batterijplan-instellingen-card.js`, `batterijplan-meters-card.js` and `batterijplan-contract-card.js`. The cards have an optional option `taal` (`nl`, `en` or `de`) that sets the language of that card; without it the card follows the language of your Home Assistant profile.

## After an update

If your browser still has the old cards, the message **New version — tap to refresh** appears. Tap it and the page loads again with the new cards.

## New in 2.0.0

- **Rules**: new rules **Charge in any cheap quarter** and **Sell reserve automatic** (both off by default, only with a dynamic contract). The status card then has a row *Sell reserve*. The solar margin, dark days, the learning reserve and the use per weekday work by themselves. See [08 · Smarter calculation](08-calculation.md).
- **Settings**: kind of contract, rate, prices, feed-in price, night hours, weekend and public holidays are now in the tile *Contract and prices*. The switch *Flanders*, the capacity tariff and an own limit in kW are in the tile *Grid connection (Flanders)*.
- **Window Peak** (only visible with *Flanders* on): the cards *Running quarter* and *Peak this month*.
- **Under a Fixed contract** the main screen, the window *Today* and the *Report* show tariffs, the expected battery charge and what the battery does instead of the plan. See [07 · Contracts, off-peak hours and Flanders](07-contracts-and-flanders.md).

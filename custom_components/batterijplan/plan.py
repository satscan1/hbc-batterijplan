"""Pure calculation rules of HBC Batterijplan (no Home Assistant imports).

1-to-1 port of the template sensor ``batterijplan_proef`` (version 04-11-2026 16:10).
Two simulations over all known price quarters:
  1. HBC alone  : cheap -> charge from grid, expensive -> discharge, else solar only.
  2. Batterijplan: HBC's expensive marks plus any quarter at least ``delta`` ct above the
     cheapest quarter before it; hold charge for later expensive quarters; charge from the
     grid when a shortfall would otherwise occur; optional feed-in (sell) of surplus.

Two engines for simulation 2 (``PlanInput.engine``):
  * ``dp``         : dynamic programming over the whole horizon, only actions HBC can really execute
                     (low: L/Z/H, normal: Z/O/H, high: O/H/V). Wear (threshold delta) per discharged kWh is part
                     of the optimisation; ``kosten_plan`` stays the pure grid cost (like ``kosten_hbc``).
  * ``heuristiek`` : the earlier rules (kept; also the reference in the tests).

Actions: L charge from grid, O discharge, H hold, Z solar only, V feed in.
Point format: [t, price_ct, kind, action_hbc, charge_hbc, action_plan, charge_plan, solar_kw]
kind: 1 HBC expensive, 2 extra expensive, -1 cheap, 0 normal.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from zoneinfo import ZoneInfo
from typing import Any

try:
    from . import donker, hbcmarks, prices as price_calc, verkoopreserve, zonmarge
except ImportError:  # plain import in the offline tests
    import donker
    import verkoopreserve
    import hbcmarks
    import prices as price_calc
    import zonmarge

QUARTER = 900
MIN_CHARGE_QUARTERS = 2  # grid charging in blocks of at least 30 minutes (one quarter was too short for HBC)
MAX_HORIZON = 129600  # 36 hours
BE_CAP_EUR_PER_KW_MONTH = 4.45  # Flanders capacity tariff: 53.39 EUR/kW/year / 12 (source: energiehulp.be)
SWITCH_COST = 0.02  # EUR per change between hold (H) and discharge/sell (O/V) in the dp plan; stops flip-flopping on near-equal prices (09-11-2026)
SHIFT_MAX_EUR = 0.005  # EUR the whole plan may become dearer by moving charge blocks to an earlier, cheaper moment (issue #12)
SHIFT_ROUND = 0.0005 + 1e-9  # kWh: ``need`` is rounded to 3 decimals, so a charge quarter at the BE limit can be this far off (2 W)


@dataclass
class PlanInput:
    """Everything the calculation needs; the caller reads it from Home Assistant."""

    now_ts: float
    capacity: float  # kWh, total
    margin: float = 0.3  # kWh kept in reserve
    storage_fee: float = 0.0  # EUR/kWh excl. VAT (supplier mark-up)
    vat: float = 0.21  # VAT rate on purchase (0.21 = 21 %)
    feed_in_fee: float = 0.02  # EUR/kWh added to the exchange price when feeding in (no net metering)
    feed_in_bonus: float = 10.0  # % extra on a positive feed-in price in daytime (0 = none)
    bonus_from: int = 8  # first hour of the daytime bonus (also any quarter with solar > 0)
    bonus_to: int = 17  # hour the daytime bonus ends (exclusive)
    all_in: bool = False  # HBC prices already include everything
    delta: float = 6.0  # ct/kWh, HBC dynamic threshold delta
    battery_count: int = 0
    soc: list[float] = field(default_factory=list)  # % per battery (-1 = unknown)
    cutoff: list[float] = field(default_factory=list)  # % discharge cut-off per battery
    charge_w: list[float] = field(default_factory=list)  # max charge power W per battery
    discharge_w: list[float] = field(default_factory=list)  # max discharge power W per battery
    marks: list[dict[str, Any]] = field(default_factory=list)  # [{start(ms), price(ct), mark}]
    datapoints_per_hour: float = 4
    profile: list[float] = field(default_factory=list)  # 24 values, W per hour
    fallback_w: float = 400.0
    pv10: dict[int, float] = field(default_factory=dict)  # half-hour start ts -> kW (pessimistic, used for calculation)
    pv: dict[int, float] = field(default_factory=dict)  # half-hour start ts -> kW (shown in chart)
    time_zone: str = "UTC"  # Home Assistant time zone; hour of day (profile, daytime) is local
    rule_charge: bool = True
    rule_discharge: bool = True
    rule_hold: bool = True
    rule_feed_in: bool = True
    prev_l_run: int = 0  # quarters in a row just before now that charged from the grid
    engine: str = "dp"  # "dp" (default) or "heuristiek"
    # replay of measured days (advisor.py); None / defaults = normal behaviour
    use_q: dict[int, float] | None = None  # quarter start ts -> measured house use W (replaces profile / fallback)
    solar_q: dict[int, float] | None = None  # quarter start ts -> measured solar kW (replaces pv10 / pv)
    horizon: int = 0  # seconds of price quarters to plan (0 = MAX_HORIZON)
    grid_step: float = 0.05  # kWh step of the dp level grid (coarser = faster, used by the replay)
    country: str = "nl"  # "nl" (default), "de" (fixed feed-in tariff, no selling from the battery) or "be" (Flanders); compared case-insensitively
    feed_in_fixed: float = 0.077  # EUR/kWh fixed feed-in tariff, only used for "de"
    limit_w: float | None = None  # W grid import limit (HBC peak shaving), only used for "be"; None = off
    # 2.0.0: charge from the grid in any quarter Batterijplan itself recognises as cheap (HBC's own marking rule without HBC's
    # cap on the number of cheap hours); steering then puts HBC's main strategy on Charge for that block (steering.any_quarter_charge)
    charge_any: bool = False
    # 2.0.0: solar risk margin that grows with the lead time (zonmarge.py) instead of the cautious estimate everywhere
    solar_margin: bool = False
    # 2.0.0: dark days after the price horizon (donker.py): kWh above the reserve the plan should keep at the end of the horizon;
    # each kWh below it is worth the average purchase price of the horizon instead of the cheapest one (0 = earlier behaviour)
    end_floor: float = 0.0
    # 2.0.0: consumption per weekday x hour (7 x 24 W, Monday = 0), only when the self-test shows it forecasts better (weekprofiel.py)
    profile_week: list[list[float | None]] | None = None
    # 2.0.0 (issue #9): rule 'Sell reserve automatic' with HBC 'Sell until: energy reserve'. A sell quarter (V) then stops at the
    # energy the house needs until the next cheap quarter (verkoopreserve.py); after that HBC runs its 'Then use' (``sell_then``:
    # "O" discharges to the house, "H" keeps the charge). False = earlier behaviour (sell down to the reserve of the plan)
    sell_reserve: bool = False
    sell_then: str = "O"
    # klus 5b: the contract part of Batterijplan Pro. With a price model (prices.PriceModel) every quarter is priced by it; None = the simple
    # calculation with the fields above. ``fixed_feed``: feed-in under a fixed compensation, so nothing is sold from the battery (None = "de" does)
    price_model: Any = None
    fixed_feed: bool | None = None


def no_selling(inp: PlanInput) -> bool:
    """Selling from the battery is not allowed: rule off, or a fixed compensation for feed-in that earns nothing extra."""
    fixed = inp.country.lower() == "de" if inp.fixed_feed is None else inp.fixed_feed
    return not inp.rule_feed_in or fixed


def grid_cost(x: dict[str, Any], net: float) -> float:
    """Cost (EUR) of ``net`` kWh with the grid in quarter ``x``. The solar surplus may earn another price ("es") than the battery ("e")."""
    if net > 0:
        return net * x["b"]
    if "es" not in x:
        return net * x["e"]
    solar = min(-net, max(-x["need"], 0.0))
    return -solar * x["es"] + (net + solar) * x["e"]


def stored_energy(soc: list[float], cutoff: list[float], nbat: int, cap: float) -> float:
    """Usable charge in kWh above the HBC cut-off, averaged over all batteries; -1 when a SOC or the capacity is unknown."""
    s_sum = 0.0
    ok = 0
    for i in range(nbat):
        so = soc[i] if i < len(soc) else -1
        cut = cutoff[i] if i < len(cutoff) else 10
        if so >= 0:
            s_sum += max(so - cut, 0) / max(100 - cut, 1)
            ok += 1
    return (s_sum / ok * cap) if (nbat > 0 and ok == nbat and cap > 1) else -1.0


def _mark_start_ms(start: Any) -> float:
    """Return mark start as milliseconds since epoch."""
    if isinstance(start, (int, float)):
        return float(start)
    if isinstance(start, str):
        try:
            return float(start)
        except ValueError:
            return datetime.fromisoformat(start).timestamp() * 1000
    return start.timestamp() * 1000  # datetime


def own_low_marks(marks: list[dict[str, Any]], delta: float, per_hour: float, tz: ZoneInfo) -> list[bool]:
    """Cheap quarters as Batterijplan recognises them itself (2.0.0): HBC's own marking rule (pair the cheapest with the most
    expensive per local day while the spread is at least the threshold delta), but WITHOUT HBC's cap on the number of cheap
    hours per day. A quarter HBC marks cheap is always one of these. Same order as ``marks``."""
    if not marks:
        return []
    prices = [float(m.get("price") or 0) for m in marks]
    days = [datetime.fromtimestamp(_mark_start_ms(m["start"]) / 1000, tz).date() for m in marks]
    out = hbcmarks.mark_quarters(prices, days, delta, 0, 0, per_hour)
    return [o == "low" or m.get("mark") == "low" for o, m in zip(out, marks)]


def _prepare(inp: PlanInput) -> dict[str, Any]:
    """Shared part: stored energy, power limits, the list of price quarters (``Q``)."""
    T = int((inp.now_ts + 90) // QUARTER * QUARTER)
    cap = inp.capacity
    marge = inp.margin
    opslag = inp.storage_fee
    fa = 0.01 if inp.all_in else (1 + inp.vat) / 100
    fb = 0.0 if inp.all_in else opslag * (1 + inp.vat)
    bonus = 1 + inp.feed_in_bonus / 100
    delta = max(inp.delta, 0.1)
    pm = inp.price_model
    if pm is not None:  # what one ct/kWh of price difference is worth when buying: VAT and the factor on the market price, unless the price holds everything
        fa = 0.01 * (1.0 if pm.basis == "all-in" else pm.factor_buy) * (1 + pm.vat if pm.basis == "excl" else 1.0)
    nbat = inp.battery_count

    # --- stored energy above HBC cut-off, averaged over all batteries ---
    Eruw = stored_energy(inp.soc, inp.cutoff, nbat, cap)
    E = max(Eruw - marge, 0)
    top = max(cap - marge, 0)
    lw = sum(inp.charge_w[:nbat])
    laadq = (lw / 1000 * 0.25) if lw > 0 else cap / 8
    ow = sum(inp.discharge_w[:nbat])
    ontlq = (ow / 1000 * 0.25) if ow > 0 else laadq

    be_limit = inp.limit_w is not None and inp.country.lower() == "be"
    lim_kwh = inp.limit_w / 1000 * 0.25 if be_limit else None  # kWh per quarter at the limit
    # --- quarter list ---
    dph = inp.datapoints_per_hour
    nsub = max(int(round(4 / max(dph, 0.01))), 1)
    fallback = inp.fallback_w
    prof = inp.profile
    have_prof = len(prof) == 24
    tz = ZoneInfo(inp.time_zone)
    Qraw: list[dict[str, Any]] = []
    mn = 999.0
    own = own_low_marks(inp.marks, inp.delta, dph, tz) if inp.charge_any else [False] * len(inp.marks)
    zs = zonmarge.series(inp.pv, inp.pv10, inp.now_ts) if inp.solar_margin else None
    for mi, m in enumerate(inp.marks):
        st = _mark_start_ms(m["start"])
        mark = m.get("mark")
        p = float(m.get("price") or 0)
        for j in range(nsub):
            t = int(st / 1000) + j * QUARTER
            if T <= t < T + (inp.horizon or MAX_HORIZON):
                lt = datetime.fromtimestamp(t, tz)
                h = lt.hour  # local hour of day
                w = prof[h] if (have_prof and isinstance(prof[h], (int, float))) else fallback
                if inp.profile_week is not None:
                    wv = inp.profile_week[lt.weekday()][h]
                    w = wv if isinstance(wv, (int, float)) else w
                half = (t // 1800) * 1800
                pv = inp.pv10.get(half, 0) if zs is None else zs.get(half, 0.0)
                if inp.use_q is not None and t in inp.use_q:
                    w = inp.use_q[t]
                if inp.solar_q is not None:
                    pv = inp.solar_q.get(t, 0.0)
                d = mark == "high" or (p - mn) >= delta
                dag = pv > 0 or (inp.bonus_from <= h < inp.bonus_to)
                ex = p * 0.01 + inp.feed_in_fee
                ex = ex * bonus if (dag and ex > 0) else ex
                if inp.country.lower() == "de":
                    ex = inp.feed_in_fixed  # fixed tariff: not the market price, no daytime bonus
                buy, ex_sol = p * fa + fb, ex
                if pm is not None:
                    buy, ex, ex_sol = price_calc.prices_split(pm, t, p / 100, pv > 0)
                lq = max(0.0, min(laadq, (inp.limit_w - w) / 1000 * 0.25)) if be_limit else laadq  # BE: charge power left under the limit
                Qraw.append(
                    dict(
                        t=t, p=p, m=mark, d=d, b=buy, e=ex, own=own[mi],
                        z=inp.pv.get(half, 0) if inp.solar_q is None else pv,
                        z10=pv,  # cautious estimate (the one the plan uses)
                        need=round((w / 1000 - pv) * 0.25, 3),
                        lq=lq,  # max grid charge this quarter (kWh); = laadq unless a BE limit applies
                        lim=lim_kwh,  # kWh per quarter at the BE limit (None = no limit)
                    )
                )
                if abs(ex_sol - ex) > 1e-12:
                    Qraw[-1]["es"] = ex_sol  # only when solar surplus earns another price than the battery
                if p < mn:
                    mn = p
    Q = sorted(Qraw, key=lambda x: x["t"])
    n = len(Q)
    if inp.sell_reserve and n:
        cheap = [x["m"] == "low" or (x["own"] and inp.charge_any and inp.rule_charge) for x in Q]
        rv = verkoopreserve.per_quarter([x["need"] for x in Q], cheap, top)
    else:
        rv = [0.0] * n
    for x, r in zip(Q, rv):
        x["rv"] = r
    return {
        "T": T, "top": top, "marge": marge, "delta": delta, "fa": fa, "E": E, "Eruw": Eruw,
        "laadq": laadq, "ontlq": ontlq, "Q": Q, "n": n,
        "pmin_b": min(x["b"] for x in Q) if n else 0,
        "plater": (sum(x["b"] for x in Q) / n) if n else 0,  # average purchase price: what a kWh bought after the horizon costs
        "vloer": min(max(inp.end_floor, 0.0), top),
        "wear": delta * fa,  # EUR per discharged kWh
        "vthen": "H" if inp.sell_then == "H" else "O",
    }


def _hbc_alone(P: dict[str, Any]) -> tuple[list[list[Any]], float, float, float]:
    """Simulation 1, HBC alone: (list of [action, charge], total cost, first-quarter cost, end level)."""
    top, laadq, marge = P["top"], P["laadq"], P["marge"]
    hs = P["E"]
    hk = 0.0
    hk0 = 0.0
    hl: list[list[Any]] = []
    for x in P["Q"]:
        zon = max(-x["need"], 0)
        if x["m"] == "low":
            s2 = min(top, hs + laadq + zon)
            a = "L"
        elif x["m"] == "high" and x["need"] > 0:
            s2 = max(hs - x["need"], 0)
            a = "O"
        else:
            s2 = min(top, hs + zon)
            a = "Z"
        net = x["need"] + s2 - hs
        c = grid_cost(x, net)
        if not hl:
            hk0 = c
        hk += c
        hl.append([a, round(s2 + marge, 2), round(c, 4)])
        hs = s2
    return hl, hk, hk0, hs


def hbc_alone_step(x: dict[str, Any], s: float, top: float, laadq: float) -> tuple[float, float]:
    """One quarter of HBC alone from level ``s`` (kWh above the reserve): (grid cost, new level).
    Same rules as ``_hbc_alone``; used by the value counter for a separate HBC-alone battery (05-11-2026)."""
    zon = max(-x["need"], 0)
    if x["m"] == "low":
        s2 = min(top, s + laadq + zon)
    elif x["m"] == "high" and x["need"] > 0:
        s2 = max(s - x["need"], 0)
    else:
        s2 = min(top, s + zon)
    net = x["need"] + s2 - s
    return grid_cost(x, net), s2


def _assemble(inp: PlanInput, P: dict[str, Any], engine: str, hl, hk, hk0, hs, bl, bk, bk0, bs, wear: float) -> dict[str, Any]:
    Q, n, pmin_b = P["Q"], P["n"], P["pmin_b"]
    rest = _end_val(P, hs) - _end_val(P, bs)  # = (bs - hs) x pmin_b without a dark-days floor
    opbrengst = hk - bk + rest
    punten = []
    for i in range(n):
        x = Q[i]
        # kind decides which HBC mode class steering sets: HBC's own marks first, then 'extra expensive'
        kind = 1 if x["m"] == "high" else (-1 if x["m"] == "low" else (2 if x["d"] else 0))
        punten.append([x["t"], round(x["p"], 1), kind, hl[i][0], hl[i][1], bl[i][0], bl[i][1], round(x["z"], 2), round(x["z10"], 2)])
    return {
        "ok": P["Eruw"] >= 0 and n > 0,
        "opbrengst": round(opbrengst, 2),
        "kosten_hbc": round(hk, 2),
        "kosten_plan": round(bk, 2),
        "start": P["T"],
        "lading": round(P["Eruw"], 2) if P["Eruw"] >= 0 else None,
        "punten": punten,
        # cost per quarter (EUR) of HBC alone and of the plan, for "saved so far / still expected today" (v1.1.0)
        "kw": [[round(hl[i][2], 4) if len(hl[i]) > 2 else 0.0, round(bl[i][2], 4) if len(bl[i]) > 2 else 0.0] for i in range(n)],
        # first quarter, for the value counter (counter.py): costs and charge at its end
        "k_hbc0": round(hk0, 4),
        "k_plan0": round(bk0, 4),
        "s_hbc0": hl[0][1] if hl else None,
        "s_plan0": bl[0][1] if bl else None,
        "pmin_b": round(pmin_b, 5),
        # first quarter and battery data, for the separate HBC-alone battery of the value counter
        "q0": {k: Q[0][k] for k in ("need", "b", "e", "es", "m") if k in Q[0]} if n else None,
        "e0": round(P["E"], 4),
        "top": round(P["top"], 4),
        "laadq": round(P["laadq"], 4),
        "marge": round(P["marge"], 4),
        "engine": engine,
        "slijtage_plan": round(wear, 2),  # wear cost the plan accepted (not in kosten_plan)
        # 2.0.0: sell reserve of the first quarter (kWh above the plan's reserve; None = rule off), see verkoopreserve.py
        "verkoopreserve": Q[0].get("rv") if (n and inp.sell_reserve) else None,
    }


def _heuristic(P: dict[str, Any], inp: PlanInput, hbc_only: bool = False):
    """Simulation 2, the earlier rules. ``hbc_only`` maps every action onto what HBC can execute
    (L only in cheap, V only in expensive quarters, no O in cheap ones); used as reference in tests."""
    Q, n, top, laadq, ontlq, marge = P["Q"], P["n"], P["top"], P["laadq"], P["ontlq"], P["marge"]
    delta, pmin_b = P["delta"], P["pmin_b"]
    bs = P["E"]
    bk = 0.0
    bl: list[list[Any]] = []
    bk0 = 0.0
    for i in range(n):
        x = Q[i]
        zon = max(-x["need"], 0)
        if x["d"] and x["need"] > 0:
            fs = max(bs - x["need"], 0)
            laag = 0.0
            stop = False
            for y in Q[i + 1:]:
                if not stop and (x["p"] - y["p"]) >= delta:
                    stop = True
                if not stop:
                    if y["d"] and y["need"] > 0 and (y["p"] - x["p"]) >= delta:
                        fs = fs - y["need"]
                    elif y["need"] < 0:
                        fs = min(top, fs - y["need"])
                    if fs < laag:
                        laag = fs
            if laag < -0.01:
                s2 = bs
                a = "H"
            else:
                s2 = max(bs - x["need"], 0)
                a = "O"
        elif not x["d"]:
            fs = min(top, bs + zon)
            laag = 0.0
            stop = False
            for y in Q[i + 1:]:
                if not stop and y["p"] < x["p"]:
                    stop = True
                if not stop:
                    if y["d"] and y["need"] > 0 and (y["p"] - x["p"]) >= delta:
                        fs = fs - y["need"]
                    elif y["need"] < 0:
                        fs = min(top, fs - y["need"])
                    if fs < laag:
                        laag = fs
            if (-laag) > 0.05:
                s2 = min(top, bs + zon + min(laadq, -laag))
                a = "L"
            else:
                s2 = min(top, bs + zon)
                a = "Z"
        else:
            s2 = min(top, bs + zon)
            a = "Z"
        # rule switches off: do what HBC does at that point
        if not inp.rule_charge and a == "L" and x["m"] != "low":
            s2 = min(top, bs + zon)
            a = "Z"
        if not inp.rule_charge and x["m"] == "low" and a != "L":
            s2 = min(top, bs + laadq + zon)
            a = "L"
        if not inp.rule_discharge and a == "O" and x["m"] != "high":
            s2 = min(top, bs + zon)
            a = "Z"
        if not inp.rule_hold and a == "H":
            if x["m"] == "high":
                s2 = max(bs - x["need"], 0)
                a = "O"
            else:
                s2 = min(top, bs + zon)
                a = "Z"
        if hbc_only:
            if a == "L" and x["m"] != "low":
                s2 = min(top, bs + zon)
                a = "Z"
            elif a == "O" and x["m"] == "low":
                s2 = min(top, bs + zon)
                a = "Z"
            elif a == "Z" and x["m"] == "high":
                a = "O"  # same movement (solar surplus charges); the HBC mode for an expensive quarter
        # feed in: keep reserve for own use, only what is certainly surplus
        if not no_selling(inp) and a in ("O", "Z", "H") and s2 > 0.05 and x["e"] > 0 and (not hbc_only or x["m"] == "high"):
            rs = s2
            rlaag = s2
            stop = False
            for y in Q[i + 1:]:
                if not stop and (not y["d"]) and y["b"] < x["e"]:
                    stop = True
                if not stop:
                    if y["need"] > 0 and y["b"] > x["e"]:
                        rs = rs - y["need"]
                    elif y["need"] < 0:
                        rs = min(top, rs - y["need"])
                    if rs < rlaag:
                        rlaag = rs
            over = min(rlaag, ontlq - max(x["need"], 0), s2)
            if over > 0.05 and (x["e"] - pmin_b) * 100 >= delta:
                s2 = s2 - over
                a = "V"
        net = x["need"] + s2 - bs
        c = grid_cost(x, net)
        if not bl:
            bk0 = c
        bk += c
        bl.append([a, round(s2 + marge, 2), round(c, 4)])
        bs = s2
    return bl, bk, bk0, bs


# ---------------------------------------------------------------------------------------------
# Dynamic programming
# ---------------------------------------------------------------------------------------------
def allowed_actions(mark: Any, inp: PlanInput, own_low: bool = False) -> list[str]:
    """Actions HBC can really execute in a quarter of this class, in order of preference (ties).

    cheap (low)    : L charge from the grid (up to charge power + solar), Z charge PV, H standby
    normal         : Z charge PV, O self-consumption (discharge up to consumption), H standby
    expensive      : O self-consumption, V sell (discharge up to discharge power), H standby
    Rule switches off limit this to what HBC does by itself.
    2.0.0: with ``charge_any`` (and the rule 'charge' on) a normal quarter Batterijplan itself recognises as cheap
    (``own_low``) also allows L: HBC's main strategy Charge executes it."""
    if mark != "low" and own_low and inp.charge_any and inp.rule_charge:
        acts = ["Z", "O", "H", "L"] if mark != "high" else ["O", "V", "H", "L"]
        if not inp.rule_discharge and mark != "high":
            acts.remove("O")
        if not inp.rule_hold:
            acts.remove("H")
        if no_selling(inp) and "V" in acts:
            acts.remove("V")
        return acts
    if mark == "low":
        acts = ["L"] if not inp.rule_charge else ["L", "Z", "H"]
    elif mark == "high":
        acts = ["O", "V", "H"]
    else:
        acts = ["Z", "O", "H"]
        if not inp.rule_discharge:
            acts.remove("O")
    if not inp.rule_hold and "H" in acts:
        acts.remove("H")
    if no_selling(inp) and "V" in acts:  # DE: fixed tariff, selling from the battery earns nothing extra
        acts.remove("V")
    return acts


def _move(a: str, s: float, need: float, top: float, laadq: float, ontlq: float, vfloor: float = 0.0, vthen: str = "O") -> float:
    """Level after one quarter for HBC action ``a`` from level ``s`` (kWh above the reserve).
    ``vfloor`` (2.0.0): HBC's sell reserve for V; at or below it HBC does its 'Then use' (``vthen``) instead."""
    if a == "Z":
        return min(top, s - need) if need < 0 else s
    if a == "O":
        if need > 0:
            return s - min(need, ontlq, s)
        return min(top, s - need)
    if a == "H":
        return s
    if a == "L":
        return min(top, s + laadq + (-need if need < 0 else 0.0))
    # V: discharge up to the discharge power, the rest goes back to the grid
    if vfloor > 0:
        if s <= vfloor + 1e-9:
            return _move(vthen, s, need, top, laadq, ontlq)
        return max(s - ontlq, vfloor)
    return max(s - ontlq, 0.0)


def _no_wear(x: dict[str, Any]) -> float:
    """kWh HBC alone would discharge in this quarter anyway (house need in an expensive quarter): no extra wear for the plan."""
    return max(x["need"], 0.0) if x["m"] == "high" else 0.0


def _cost(x: dict[str, Any], s: float, s2: float, wear: float) -> tuple[float, float]:
    """(grid cost, wear cost) of one quarter. Wear only counts for discharging on top of what HBC does by itself."""
    net = x["need"] + s2 - s
    c = grid_cost(x, net)
    extra = s - s2 - _no_wear(x)
    return c, extra * wear if extra > 0 else 0.0


def _cap_pen(x: dict[str, Any], net: float) -> float:
    """BE: penalty for grid import above the limit in this quarter: (import kW - limit kW) x EUR/kW/month. 0 otherwise.
    Only steers the dp (holds charge to flatten the peak); not part of ``kosten_plan``."""
    lim = x["lim"]
    if lim is None or net <= lim:
        return 0.0
    return (net - lim) * 4 * BE_CAP_EUR_PER_KW_MONTH

def evaluate_actions(inp: PlanInput, actions: list[str], P: dict[str, Any] | None = None) -> dict[str, float]:
    """Score an action list (one letter per quarter) with the dp model: grid cost, wear,
    and the objective = cost + wear - end level x cheapest purchase price. Used by the tests."""
    P = P or _prepare(inp)
    s = P["E"]
    cost = wear = pen = 0.0
    for x, a in zip(P["Q"], actions):
        s2 = _move(a, s, x["need"], P["top"], x["lq"], P["ontlq"], x.get("rv", 0.0), P.get("vthen", "O"))
        c, w = _cost(x, s, s2, P["wear"])
        cost += c
        wear += w
        pen += _cap_pen(x, x["need"] + s2 - s)
        s = s2
    return {"cost": cost, "wear": wear, "end": s, "cap": pen, "objective": cost + wear + pen + _end_val(P, s)}


def _end_val(P: dict[str, Any], s: float) -> float:
    """End value of level ``s`` (negative cost): the cheapest purchase price per kWh, below a dark-days floor the average one."""
    return donker.end_value(s, P["pmin_b"], P.get("plater", P["pmin_b"]), P.get("vloer", 0.0))


def _dp(P: dict[str, Any], inp: PlanInput):
    Q, n, top, laadq, ontlq = P["Q"], P["n"], P["top"], P["laadq"], P["ontlq"]
    marge, wear, pmin_b = P["marge"], P["wear"], P["pmin_b"]
    gs = max(inp.grid_step, 0.01)
    ns = 0 if top <= 0.001 else min(max(int(-(-top // gs)), 1), 800)  # grid 0.05 kWh (coarser for huge batteries)
    step = top / ns if ns else 1.0
    grid = [i * step for i in range(ns + 1)]
    inv = 1.0 / step

    def interp(v: list[float], s: float) -> float:
        if ns == 0 or s <= 0:
            return v[0]
        pos = s * inv
        i = int(pos)
        if i >= ns:
            return v[ns]
        return v[i] + (v[i + 1] - v[i]) * (pos - i)

    acts_q = [allowed_actions(x["m"], inp, x.get("own", False)) for x in Q]
    assert all(acts_q), "a quarter without an allowed action"
    M = max(int(MIN_CHARGE_QUARTERS), 1)

    def acts_for(t: int, k: int) -> list[str]:
        """k = quarters already charged in the running grid-charge block (0 = no block running)."""
        acts = acts_q[t]
        if 0 < k < M and "L" in acts:
            return ["L"]  # finish the started charge block (at least M quarters)
        return acts

    def k_next(a: str, k: int) -> int:
        return min(k + 1, M) if a == "L" else 0

    def p_state(a: str, s: float, s2: float) -> int:
        """0 = other, 1 = held, 2 = discharged/sold (level goes down)."""
        if a == "H":
            return 1
        return 2 if s2 < s - 1e-9 else 0

    def pen(p: int, pn: int) -> float:
        return SWITCH_COST if (p == 1 and pn == 2) or (p == 2 and pn == 1) else 0.0

    # V[t][k][i]: best future cost from quarter t, block state k, level grid[i]
    V = [[[[0.0] * (ns + 1) for _ in range(3)] for _ in range(M + 1)] for _ in range(n + 1)]
    for k in range(M + 1):
        for p in range(3):
            V[n][k][p] = [_end_val(P, s) for s in grid]
    for t in range(n - 1, -1, -1):
        x = Q[t]
        need, b, e, lq, lim, rv = x["need"], x["b"], x["e"], x["lq"], x["lim"], x.get("rv", 0.0)
        vthen = P.get("vthen", "O")
        solar = max(-need, 0.0) if "es" in x else 0.0
        free = _no_wear(x)  # discharge HBC does too: no wear
        extra = x["es"] - e if "es" in x else 0.0
        for k in range(M + 1):
            acts = acts_for(t, k)
            for p in range(3):
                vt = V[t][k][p]
                for i in range(ns + 1):
                    s = grid[i]
                    best = 1e18
                    for a in acts:
                        s2 = _move(a, s, need, top, lq, ontlq, rv, vthen)
                        net = need + s2 - s
                        pn = p_state(a, s, s2)
                        v = (net * b if net > 0 else net * e - (min(-net, solar) * extra if extra else 0.0)) + ((s - s2 - free) * wear if s - s2 > free else 0.0) + pen(p, pn) + interp(V[t + 1][k_next(a, k)][pn], s2)
                        if lim is not None and net > lim:
                            v += (net - lim) * 4 * BE_CAP_EUR_PER_KW_MONTH
                        if v < best:
                            best = v
                    vt[i] = best
    # forward pass on exact (continuous) levels
    s = P["E"]
    k = min(max(int(inp.prev_l_run), 0), M)
    p = 0
    bl: list[list[Any]] = []
    bk = bk0 = bw = 0.0
    for t in range(n):
        x = Q[t]
        best, ba, bs2, bc, bwr, bp = 1e18, "", s, 0.0, 0.0, 0
        for a in acts_for(t, k):
            s2 = _move(a, s, x["need"], top, x["lq"], ontlq, x.get("rv", 0.0), P.get("vthen", "O"))
            c, w = _cost(x, s, s2, wear)
            pn = p_state(a, s, s2)
            v = c + w + _cap_pen(x, x["need"] + s2 - s) + pen(p, pn) + interp(V[t + 1][k_next(a, k)][pn], s2)
            if v < best - 1e-9:
                best, ba, bs2, bc, bwr, bp = v, a, s2, c, w, pn
        if t == 0:
            bk0 = bc
        bk += bc
        bw += bwr
        bl.append([ba, round(bs2 + marge, 2), round(bc, 4)])
        k = k_next(ba, k)
        p = bp
        s = bs2
    earlier = _earlier_charge(P, inp, [r[0] for r in bl])
    if earlier is not None:
        return earlier
    return bl, bk, bk0, s, bw


def _replay(P: dict[str, Any], acts: list[str]) -> dict[str, Any]:
    """Run an action list through the dp model. ``res`` has the form ``_dp`` returns; ``total`` is what the dp minimises
    (grid cost, wear, capacity penalty, switch cost and end value)."""
    s, p = P["E"], 0
    bl: list[list[Any]] = []
    levels: list[float] = []
    nets: list[float] = []
    bk = bk0 = bw = extra = 0.0
    for x, a in zip(P["Q"], acts):
        s2 = _move(a, s, x["need"], P["top"], x["lq"], P["ontlq"], x.get("rv", 0.0), P.get("vthen", "O"))
        c, w = _cost(x, s, s2, P["wear"])
        net = x["need"] + s2 - s
        pn = 1 if a == "H" else (2 if s2 < s - 1e-9 else 0)
        extra += _cap_pen(x, net) + (SWITCH_COST if (p, pn) in ((1, 2), (2, 1)) else 0.0)
        if not bl:
            bk0 = c
        bk += c
        bw += w
        bl.append([a, round(s2 + P["marge"], 2), round(c, 4)])
        levels.append(s2)
        nets.append(net)
        s, p = s2, pn
    return {"res": (bl, bk, bk0, s, bw), "cost": bk, "total": bk + bw + extra + _end_val(P, s), "levels": levels, "nets": nets}


def _shift_ok(P: dict[str, Any], old: dict[str, Any], new: dict[str, Any]) -> bool:
    """May the shifted plan replace the plan of the dp? At most SHIFT_MAX_EUR dearer (grid cost and total), in no quarter less
    charge than before (so no reserve, sell reserve or dark-days floor can be undercut by the shift) and no quarter newly
    above the BE limit."""
    if new["total"] > old["total"] + SHIFT_MAX_EUR or new["cost"] > old["cost"] + SHIFT_MAX_EUR:
        return False
    if any(b < a - 1e-6 for a, b in zip(old["levels"], new["levels"])):
        return False
    return all(x["lim"] is None or b <= max(a, x["lim"]) + SHIFT_ROUND for x, a, b in zip(P["Q"], old["nets"], new["nets"]))


def _earlier_charge(P: dict[str, Any], inp: PlanInput, acts: list[str]):
    """Issue #12: the dp calls two plans equal when they differ by a fraction of a cent, and then charges at the later moment.
    Move a grid-charge block to the cheapest earlier block of the same length, as long as ``_shift_ok`` agrees. All shifts
    together are compared with the plan of the dp, so they share one SHIFT_MAX_EUR. None = nothing to move."""
    Q, n = P["Q"], P["n"]
    if "L" not in acts:
        return None
    allowed = [allowed_actions(x["m"], inp, x.get("own", False)) for x in Q]
    # what a quarter does when its charging moves away: solar only, otherwise hold (None: this quarter must keep charging)
    free = [next((a for a in ("Z", "H") if a in al), None) for al in allowed]
    old = _replay(P, acts)
    best = None

    def shifted(i: int, j: int) -> tuple[list[str], dict[str, Any]] | None:
        size = j - i
        price = sum(x["b"] for x in Q[i:j])
        options = []
        for k in range(i):
            if all("L" in allowed[t] and (t >= i or acts[t] != "L") for t in range(k, k + size)):
                pk = sum(x["b"] for x in Q[k:k + size])
                if pk < price - 1e-9:
                    options.append((round(pk, 9), k))
        for _pk, k in sorted(options):  # cheapest first, at the same price the earliest
            left = range(max(i, k + size), j)
            if any(free[t] is None for t in left):
                continue
            na = list(acts)
            for t in left:
                na[t] = free[t]
            na[k:k + size] = ["L"] * size
            new = _replay(P, na)
            if _shift_ok(P, old, new):
                return na, new
        return None

    i = 0
    while i < n:
        if acts[i] != "L":
            i += 1
            continue
        j = i
        while j < n and acts[j] == "L":
            j += 1
        hit = shifted(i, j) if j - i >= MIN_CHARGE_QUARTERS else None
        if hit:
            acts, best = hit
        i = j
    return best["res"] if best else None


def plan_heuristiek(inp: PlanInput) -> dict[str, Any]:
    """Earlier rules (rule-of-thumb), kept next to the dp engine."""
    P = _prepare(inp)
    hl, hk, hk0, hs = _hbc_alone(P)
    bl, bk, bk0, bs = _heuristic(P, inp)
    return _assemble(inp, P, "heuristiek", hl, hk, hk0, hs, bl, bk, bk0, bs, 0.0)


def _peak_pen(P: dict[str, Any], rows: list[list[Any]]) -> float:
    """BE: capacity penalty of a list of [action, charge, cost] rows; 0 without a limit."""
    s, total = P["E"], 0.0
    for x, r in zip(P["Q"], rows):
        s2 = r[1] - P["marge"]
        total += _cap_pen(x, x["need"] + s2 - s)
        s = s2
    return total


def plan_dp(inp: PlanInput) -> dict[str, Any]:
    """Dynamic programming over the whole horizon with HBC-executable actions only."""
    P = _prepare(inp)
    hl, hk, hk0, hs = _hbc_alone(P)
    bl, bk, bk0, bs, bw = _dp(P, inp)
    # safety net: a plan that earns less than HBC by itself (BE: the peak included) is not used, the plan then follows HBC
    gain = hk - bk + _end_val(P, hs) - _end_val(P, bs) + _peak_pen(P, hl) - _peak_pen(P, bl)
    if gain < -0.005:
        # same movement as HBC; in an expensive quarter the mode for it is self-consumption
        bl = [["O" if x["m"] == "high" and a == "Z" else a, lvl, c] for x, (a, lvl, c) in zip(P["Q"], hl)]
        bk, bk0, bs, bw = hk, hk0, hs, 0.0
    return _assemble(inp, P, "dp", hl, hk, hk0, hs, bl, bk, bk0, bs, bw)


def plan_cost(inp: PlanInput) -> dict[str, float] | None:
    """Only the dp plan's grid cost, end level and cheapest purchase price (for the HBC settings replay,
    advisor.py): no HBC-alone simulation, no point list. None when the plan cannot run (no battery data)."""
    P = _prepare(inp)
    if P["Eruw"] < 0 or not P["n"]:
        return None
    _bl, bk, _bk0, bs, bw = _dp(P, inp)
    return {"cost": bk, "end": bs, "pmin_b": P["pmin_b"], "wear": bw}


def compute(inp: PlanInput) -> dict[str, Any]:
    """Return dict(ok, opbrengst, kosten_hbc, kosten_plan, start, lading, punten, ...)."""
    return plan_dp(inp) if inp.engine == "dp" else plan_heuristiek(inp)

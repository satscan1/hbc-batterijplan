"""2.0.0 sell reserve (GitHub issue #9): HBC 'Keep energy in reserve' from the plan (verkoopreserve.py) and its effect on the plan."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan"))
import plan  # noqa: E402
import verkoopreserve as vr  # noqa: E402
from test_plan import _inp, _marks  # noqa: E402


def test_need_until_next_cheap_quarter():
    needs = [0.25] * 6
    cheap = [False, False, False, True, False, False]
    assert vr.need_until_cheap(needs, cheap, 0, 10) == 0.75  # quarters 0, 1, 2; stops at the cheap quarter 3
    assert vr.need_until_cheap(needs, cheap, 3, 10) == 0.75  # a cheap start quarter itself counts, then on to the end
    assert vr.per_quarter(needs, cheap, 10) == [0.75, 0.5, 0.25, 0.75, 0.5, 0.25]


def test_solar_surplus_refills_worst_deficit_counts():
    # evening use first, then solar surplus, then use again: the worst running deficit, not the plain sum of the uses
    assert vr.need_until_cheap([0.5, 0.5, -2.0, 0.5, 0.5], [False] * 5, 0, 10) == 1.0
    # refill is capped at top: surplus beyond the battery cannot pre-fund a later deficit
    assert vr.need_until_cheap([-5.0, 3.0], [False, False], 0, 1.0) == 2.0
    assert vr.need_until_cheap([-1.0, -1.0], [False, False], 0, 10) == 0.0


def test_helper_value_step_and_range():
    assert vr.helper_value(2.21, 0.3, 0.1, 0, 30, 10) == 2.6  # rounded UP to the step
    assert vr.helper_value(2.2, 0.3, 0.1, 0, 30, 10) == 2.5  # exactly on the step stays
    assert vr.helper_value(14.0, 0.3, 0.1, 0, 30, 9.95) == 9.9  # never above the usable energy (HBC's Min/max node would lower it)
    assert vr.helper_value(14.0, 0.3, 0.5, 0, 12, 20) == 12.0  # never above the helper max
    assert vr.helper_value(0.0, 0.0, 0.1, 1.0, 30, 10) == 1.0  # never below the helper min


def test_should_write_real_difference_once_per_quarter():
    assert vr.should_write(None, 3.0, 0.1, 900, None)
    assert not vr.should_write(3.0, 3.4, 0.1, 900, None)  # less than 0.5 kWh
    assert vr.should_write(3.0, 3.5, 0.1, 900, None)
    assert not vr.should_write(3.0, 5.0, 0.1, 900, 900)  # already written this quarter
    assert not vr.should_write(3.0, 3.9, 1.0, 900, None)  # helper step 1 kWh: then the step counts
    assert vr.should_write(3.0, 4.0, 1.0, 900, None)


def test_then_action():
    assert vr.then_action("Self-consumption") == "O" and vr.then_action("Zero import") == "O"
    assert vr.then_action("Charge PV") == "H" and vr.then_action("Full stop") == "H" and vr.then_action(None) == "H"


def _case(**kw):
    # 4 expensive quarters (HBC high), 8 normal ones, 2 cheap ones; 1 kW house use; battery 10 kWh at 60 %, 10 kW discharge
    m = _marks([90] * 4 + [25] * 8 + [10, 10], {0: "high", 1: "high", 2: "high", 3: "high", 12: "low", 13: "low"})
    return plan.compute(_inp(marks=m, capacity=10, soc=[60], charge_w=[2500], discharge_w=[10000], profile=[1000] * 24,
                             rule_feed_in=True, **kw))


def test_rule_off_plan_identical():
    a, b = _case(), _case(sell_reserve=False)
    assert a["punten"] == b["punten"] and a["opbrengst"] == b["opbrengst"] and a["verkoopreserve"] is None


def test_plan_sells_only_down_to_the_reserve():
    off, on = _case(), _case(sell_reserve=True)
    marge = on["marge"]
    # without the rule the plan sells the battery empty in the expensive quarters
    assert min(p[6] for p in off["punten"][:4]) <= marge + 0.05
    # with the rule a sell quarter stops at the house use until the cheap quarters (+ the plan's reserve)
    sold = [i for i, p in enumerate(on["punten"]) if p[5] == "V"]
    assert sold
    for i in sold:
        need = vr.need_until_cheap([0.25] * 12 + [0.25, 0.25], [False] * 12 + [True, True], i, 10)
        assert on["punten"][i][6] >= need + marge - 0.02
    assert on["verkoopreserve"] == 3.0  # 12 quarters x 0.25 kWh until the first cheap quarter
    # the house still uses that reserve afterwards (HBC 'Then use: Self-consumption')
    assert any(p[5] == "O" for p in on["punten"][4:12])


def test_then_use_hold_keeps_the_rest():
    on = _case(sell_reserve=True, sell_then="H")
    sold = [i for i, p in enumerate(on["punten"]) if p[5] == "V"]
    assert sold and all(on["punten"][i][6] >= 2.0 for i in sold)


ACTIVE = dict(rule_on=True, contract_dynamic=True, sell_goal="energy reserve", live=True, strategy="Dynamic", ours_charge=False)


def test_active_only_with_all_four_conditions():
    assert vr.inactive_reason(**ACTIVE) == ""
    cases = {
        "regel uit": dict(rule_on=False),
        "geen dynamisch contract": dict(contract_dynamic=False),
        "HBC 'Sell until' staat niet op 'energy reserve'": dict(sell_goal="batteries are empty"),
        "live uit": dict(live=False),
        "HBC niet op Dynamic": dict(strategy="Self-consumption"),
    }
    for reden, change in cases.items():
        assert vr.inactive_reason(**{**ACTIVE, **change}) == reden, reden
    assert vr.inactive_reason(**{**ACTIVE, "sell_goal": None}) != ""  # HBC helper unknown: not active


def test_own_charge_block_stays_active_no_back_and_forth():
    """Dynamic -> Charge set by Batterijplan itself -> Dynamic: active the whole time; a Charge you chose yourself is not."""
    seq = [("Dynamic", False), ("Charge", True), ("Charge", True), ("Dynamic", False)]
    assert all(vr.inactive_reason(**{**ACTIVE, "strategy": s, "ours_charge": o}) == "" for s, o in seq)
    assert vr.inactive_reason(**{**ACTIVE, "strategy": "Charge", "ours_charge": False}) == "HBC niet op Dynamic"

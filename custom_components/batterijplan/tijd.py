"""The time zone, made once (no Home Assistant imports).

Building a ``ZoneInfo`` reads a file, which may not happen on Home Assistant's event loop. The coordinator therefore hands over the zone Home Assistant already holds (``zet``); everything else asks
``zone``. Only outside Home Assistant (tests, tools) a zone is built here from its name.
"""
from __future__ import annotations

from datetime import timezone, tzinfo
from zoneinfo import ZoneInfo

_ZONES: dict[str, tzinfo] = {"UTC": timezone.utc}


def zet(naam: str, zone_: tzinfo) -> None:
    _ZONES[str(naam)] = zone_


def zone(naam: str) -> tzinfo:
    z = _ZONES.get(naam)
    if z is None:
        z = _ZONES[naam] = ZoneInfo(naam)
    return z

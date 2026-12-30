"""Select the intended Beijing shift once, before contending for the queue."""
from datetime import timedelta


def target(now, slot=None):
    starts = [now.replace(hour=h, minute=0, second=0, microsecond=0) for h in (8, 14, 20)]
    # Desktop heartbeats can start several minutes before the nominal hour.
    eligible = [t for t in starts if t <= now + timedelta(minutes=10)]
    start = starts[(8, 14, 20).index(int(slot))] if slot else max(eligible, default=None)
    if start is None or start not in eligible or now >= end(start):
        raise ValueError("outside the requested Beijing shift, no collection")
    return start


def end(start):
    return start + timedelta(hours=4 if start.hour == 20 else 6)

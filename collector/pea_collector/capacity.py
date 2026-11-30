"""Bound active Yahoo collection without changing cadence or authorization.

24 fits the current 20-minute workflow planning envelope with default 15-second
provider attempts, cleanup/retry allowance and setup/delivery reserves. This is a
technical ceiling, not storage/provider admission; see the V2.0.1 capacity study.
"""

MAX_INSTRUMENTS = 24

"""Small statistics helpers (pure python, no numpy needed)."""


def mean(xs):
    xs = [x for x in xs if x is not None]
    return sum(xs) / len(xs) if xs else None


def ols_slope(xs, ys):
    """Least-squares slope and its standard error. Returns (slope, stderr)."""
    pts = [(x, y) for x, y in zip(xs, ys) if y is not None]
    n = len(pts)
    if n < 3:
        return 0.0, 0.0
    mx = sum(p[0] for p in pts) / n
    my = sum(p[1] for p in pts) / n
    sxx = sum((p[0] - mx) ** 2 for p in pts)
    sxy = sum((p[0] - mx) * (p[1] - my) for p in pts)
    slope = sxy / sxx
    resid = sum((p[1] - (my + slope * (p[0] - mx))) ** 2 for p in pts)
    se = (resid / (n - 2) / sxx) ** 0.5
    return slope, se


def aggregate_daily(dates, series, how="mean"):
    """Group daily values into {(year, month): value}. how = mean | sum."""
    buckets = {}
    for d, v in zip(dates, series):
        if v is None:
            continue
        key = (int(d[:4]), int(d[5:7]))
        buckets.setdefault(key, []).append(v)
    f = (lambda a: sum(a) / len(a)) if how == "mean" else sum
    return {k: f(v) for k, v in buckets.items()}

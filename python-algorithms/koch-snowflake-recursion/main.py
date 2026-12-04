"""Koch Snowflake Infinite Fractal Recursion in Python (@azmyacode)"""
import math


def koch_segment(p1, p2, depth):
    if depth == 0:
        return [p1]
    x1, y1 = p1
    x2, y2 = p2
    dx, dy = (x2 - x1) / 3.0, (y2 - y1) / 3.0

    a = (x1 + dx, y1 + dy)
    b = (x1 + 2 * dx, y1 + 2 * dy)
    angle = math.radians(-60)
    peak = (
        a[0] + dx * math.cos(angle) - dy * math.sin(angle),
        a[1] + dx * math.sin(angle) + dy * math.cos(angle),
    )

    return (
        koch_segment(p1, a, depth - 1)
        + koch_segment(a, peak, depth - 1)
        + koch_segment(peak, b, depth - 1)
        + koch_segment(b, p2, depth - 1)
    )


def koch_snowflake(depth=3, size=300):
    h = size * math.sqrt(3) / 2
    p1 = (0.0, 0.0)
    p2 = (size, 0.0)
    p3 = (size / 2, h)
    return (
        koch_segment(p1, p2, depth)
        + koch_segment(p2, p3, depth)
        + koch_segment(p3, p1, depth)
    )


if __name__ == "__main__":
    for d in range(5):
        pts = koch_snowflake(depth=d)
        print(f"Depth {d}: {len(pts):>4} segments (3 * 4^{d} = {3 * (4 ** d)})")

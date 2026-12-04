"""Bubble Sort vs. Quick Sort — Step Counter & Benchmark (@azmyacode)"""
import random
import time


def bubble_sort_steps(arr):
    a = list(arr)
    steps = 0
    n = len(a)
    for i in range(n):
        for j in range(0, n - i - 1):
            steps += 1
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
    return a, steps


def quick_sort_steps(arr):
    a = list(arr)
    steps = 0

    def _qsort(lo, hi):
        nonlocal steps
        if lo >= hi:
            return
        pivot = a[hi]
        i = lo
        for j in range(lo, hi):
            steps += 1
            if a[j] <= pivot:
                a[i], a[j] = a[j], a[i]
                i += 1
        a[i], a[hi] = a[hi], a[i]
        _qsort(lo, i - 1)
        _qsort(i + 1, hi)

    _qsort(0, len(a) - 1)
    return a, steps


if __name__ == "__main__":
    data = random.sample(range(1, 501), 300)

    t0 = time.perf_counter()
    _, b_steps = bubble_sort_steps(data)
    b_ms = (time.perf_counter() - t0) * 1000

    t0 = time.perf_counter()
    _, q_steps = quick_sort_steps(data)
    q_ms = (time.perf_counter() - t0) * 1000

    print(f"Array size : {len(data)}")
    print(f"Bubble Sort: {b_steps:>6} comparisons ({b_ms:.2f} ms)")
    print(f"Quick Sort : {q_steps:>6} comparisons ({q_ms:.2f} ms)")

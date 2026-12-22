"""Independent integer enumeration for the extra-fact experiment. Python standard library only."""
from itertools import combinations, product
from collections import defaultdict


def main():
    # Each log is an eight-bit tuple in A/B, US/EU, AM/PM product order.
    rows = list(product(("A", "B"), ("US", "EU"), ("AM", "PM")))
    groups = defaultdict(list)
    with_total = set()
    with_fact = [set() for row in rows]
    for log in product((0, 1), repeat=8):
        counts = tuple(
            sum(v for row, v in zip(rows, log) if row[i] == a and row[j] == b)
            for i, j in combinations(range(3), 2)
            for a in sorted({row[i] for row in rows})
            for b in sorted({row[j] for row in rows})
        )
        groups[counts].append(log)
        with_total.add((counts, sum(log)))
        for slot, value in enumerate(log):
            with_fact[slot].add((counts, value))

    pairs = [pair for group in groups.values() for pair in combinations(group, 2)]
    if len(pairs) != 1 or len(groups) != 255 or len(with_total) != 255:
        raise ValueError("Unexpected number of matches")
    left, right = pairs[0]
    if any(x == y for x, y in zip(left, right)) or any(len(g) != 256 for g in with_fact):
        raise ValueError("A single exact decision failed to distinguish the pair")
    print("Distinct summaries: counts =", len(groups), "with total =", len(with_total))
    print("With one fixed decision, by slot:", [len(g) for g in with_fact])
    print("Matching logs, yes=1:", *("".join(map(str, log)) for log in (left, right)))
    print("No release or model call. Synthetic, binary, unordered example only.")


if __name__ == "__main__":
    main()

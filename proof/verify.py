"""Two patches, two regions, two windows. No models, network or release actions."""
from collections import Counter, defaultdict
from itertools import combinations, product


def main():
    releases = list(product(("A", "B"), ("US", "EU"), ("AM", "PM")))
    views = list(combinations(range(3), 2))

    def summary(log):
        return tuple(
            tuple(sorted(Counter((r[i], r[j]) for r in log).items()))
            for i, j in views
        )

    # One binary decision per release. Each log is the set of its approvals.
    groups = defaultdict(list)
    for decisions in product((False, True), repeat=len(releases)):
        log = frozenset(r for r, allowed in zip(releases, decisions) if allowed)
        groups[summary(log)].append(log)

    collisions = [pair for group in groups.values() for pair in combinations(group, 2)]
    (left, right), = collisions
    if left ^ right != set(releases):
        raise ValueError("The decisions do not disagree on every release.")
    print("Logs:", sum(map(len, groups.values())), "Distinct summaries:", len(groups))
    print("Pairs sharing a summary:", len(collisions))
    for (i, j), counts in zip(views, summary(left)):
        fields = ("patch", "region", "window")
        print(fields[i], fields[j], dict(counts))
    print("Release    Log 1   Log 2")
    for r in releases:
        print(" ".join(r), *("allow" if r in log else "deny" for log in (left, right)), sep="   ")
    print("Decision disagreements:", len(left ^ right), "of", len(releases))


if __name__ == "__main__":
    main()

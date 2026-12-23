# Boundary Snapshot

![Twelve counts match, yet all eight decisions flip. One log denies the morning release of patch A in the US. The other approves it.](assets/cover.png)

**Which number is wrong?** None of them. Each count tells you about two
things at a time. To ship, you need the answer for one patch, in one region,
at one time.

## Try the handoff

Download or clone the repository, then open [Boundary-Snapshot-02.html](Boundary-Snapshot-02.html)
locally in a browser with JavaScript enabled. No install, model or server.

1. Leave **A / US / AM** selected. You can see both logs. The simulated
   receiver has only the request and twelve counts. It holds both releases.
2. Choose **Check exact record**. Log 1 denies this request. Log 2 permits
   it. Switch to **PM** to reverse them.
3. Choose **Record missing**. The release waits. The unrelated test job can
   still run in the example.

![Two logs with identical counts but opposite decisions for patch A in the US in the morning. The receiver holds both releases.](assets/release.png)

## Why the numbers agree

Two patches, two regions and two time windows give eight possible releases.
Each has a yes or a no. The summary counts yes votes by patch and region,
patch and window, and region and window. It loses which **three** values
went together.

Under **Can one bit fix it?**, add the total. Then add the answer for
one specific release. Watch the number of distinct summaries.

| Input to the comparison | Distinct summaries out of 256 logs |
| --- | ---: |
| Twelve counts | 255 |
| Counts plus the total number of yes decisions | 255 |
| Counts plus the answer for any one fixed release | 256 |

Exactly two logs share a summary. They disagree on all eight decisions.
No rule given only that summary and the same request can distinguish them.
Identifying a log is not permission to ship.

## What if the editor already said yes?

Open [Draft-Queue-Lab.html](Draft-Queue-Lab.html). The draft is ready in all
twelve cases. Choose **Go ahead**, **Text only**, and **Explicit yes**.
The tool stops a draft the editor approved. Switch to **Text + decision**
and it goes through. Then try **Any answer** and change **Go ahead** to
**Stop**. A rule that seemed to work just ignored the editor.

## Check the result

To reproduce the checks, use Python 3.13 or 3.14 and Node.js 26. Run from the repository root:

```sh
python3 -IB proof/verify.py
python3 -IB proof/compare.py
python3 -B -m unittest discover -s tests -v
node tests/check.mjs
node tests/mutations.mjs
```

The two Python scripts use different methods to enumerate the logs. The
first prints [the recorded table](proof/result.txt). The second checks all
eight choices of the extra bit. The Python tests check the saved table and
compare the opposing logs from both methods. The Node tests compare the first script's
output line by line with the saved result, then check the embedded code.
The deterministic checks fail if any of 13 deliberately broken variants
escapes detection. No external packages are needed.

## Limits

These are synthetic examples, not production incidents or measurements of
AI performance. Each release has one current decision. There is no ordering,
expiration or other clue. The example assumes a correct lookup; it does not
authenticate a record. The page contains both answers, so it is not a blind
evaluation. No release, test job or draft is actually sent.

## Related checks

- [Consensus Is Not Evidence](https://github.com/regsaddler/consensus-is-not-evidence) · Independent reports? Follow five accounts of a bridge opening to find their shared source.
- [Decision Diff](https://github.com/regsaddler/decision-diff) · The photo terms disappeared. Does the layout need another review?
- [Chief of Staff Lite](https://github.com/regsaddler/chief-of-staff-lite) · Two yes votes hide a change in the approval rule. Does each role still have an independent veto? Try one yes instead.

## License

The [MIT License](LICENSE) covers both demos, the screenshot, cover art, code, tests and documentation.
Use of the Difference Theory name or logo does not imply endorsement.

[Report a concern](SECURITY.md) · [Difference Theory](https://differencetheory.com/)
